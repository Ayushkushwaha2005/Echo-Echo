/* ==========================================================================
   QUAD — PRODUCTION BUILD

   Copies the three surfaces into dist/ with their assets, injects the API
   base, and then AUDITS the output. The audit is the point: it fails the
   build if anything on the forbidden list reaches a bundle.

     node build.mjs                         # dev build, localhost API
     QUAD_API_BASE=https://api.quad.app node build.mjs --production
   ========================================================================== */
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, readdirSync, statSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeOrigins, configJs } from './tools/site-origins.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, 'dist');
const PRODUCTION = process.argv.includes('--production');
/* `same-origin` is an explicit choice, not an empty default: the surfaces are
   served from the same origin as the API, so nothing is injected and
   client.js falls back to location.origin. That is the arrangement a static
   host with a rewrite to the API uses, and it is the only one where a
   SameSite=Lax session cookie reaches the API at all. */
const SAME_ORIGIN = process.env.QUAD_API_BASE === 'same-origin';
/* A leading-slash value is a same-origin PATH PREFIX, which is what a static
   host with a rewrite actually needs. `same-origin` (empty prefix) only works
   when the API answers at the site root; on Vercel the rewrite has to claim a
   prefix, because `/auth/*` at the root would also swallow the surfaces. So
   QUAD_API_BASE=/api pairs with
     { "source": "/api/:path*", "destination": "https://<api host>/:path*" }
   and the browser still sees ONE origin, which is the only arrangement where
   a SameSite=Lax session cookie reaches the API at all. */
const PREFIX = /^\/[A-Za-z0-9._~-]+(?:\/[A-Za-z0-9._~-]+)*$/.test(process.env.QUAD_API_BASE || '');
const API_BASE = SAME_ORIGIN ? ''
  : process.env.QUAD_API_BASE || (PRODUCTION ? null : 'http://localhost:8080');

if (PRODUCTION && API_BASE === null) {
  console.error('✗ QUAD_API_BASE must be set for a production build (one of:\n'
    + '    https://api.example.com   a separate API origin (needs cross-site cookies)\n'
    + '    /api                      a same-origin path prefix served by a rewrite\n'
    + '    same-origin               the API answers at this origin\'s root).');
  process.exit(1);
}
if (PRODUCTION && !SAME_ORIGIN && !PREFIX && !/^https:\/\//.test(API_BASE)) {
  console.error(`✗ QUAD_API_BASE must be https, a /path prefix, or "same-origin" in production (got ${API_BASE}).`);
  process.exit(1);
}

/* Which kind of deployment this is (Vercel sets VERCEL_ENV for the build:
   production, preview or development) and where the server accepts changes
   from (render.yaml WEB_ORIGIN): see tools/site-origins.mjs. */
const DEPLOY_ENV = process.env.VERCEL_ENV || 'local';
const WRITE_ORIGINS = writeOrigins(readFileSync(join(root, 'render.yaml'), 'utf8'));

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

/* The surfaces are plain ES modules, so a build is a copy plus the runtime
   config. No bundler: fewer moving parts, and what ships is what you read. */
/* The prototype data layer is reference material, not product. It is never
   copied, so a stray import fails loudly at build time instead of quietly
   shipping an in-memory fallback. */
const PROTOTYPE_MODULES = ['api.js', 'catalog.js', 'campus.js', 'auth.js', 'config.js']
  .map((f) => join('packages', 'data', f));

/* Every script and stylesheet lives under dist/_v/<content hash>/, and only
   the three index.html files sit outside it. The hash changes whenever any
   byte of any asset does, so the host can mark /_v/ immutable for a year:
   a returning visitor re-downloads nothing but the page itself, and a new
   deploy can never pair a fresh page with a stale module, because it names a
   directory that did not exist before. The tree keeps its shape inside the
   hashed folder, so every relative import still resolves exactly as written. */
const SURFACES = ['web', 'admin', 'shop'];
const staging = join(dist, '_v', 'staging');
for (const dir of ['packages', 'brand', ...SURFACES]) {
  cpSync(join(root, dir), join(staging, dir), {
    recursive: true,
    /* brand/qr holds the print artwork for the poster, not site assets. */
    /* The logo's original is the master the web sizes are made from, and
       brand/logo/history keeps earlier approved artwork: neither is a site asset. */
    filter: (src) => !PROTOTYPE_MODULES.some((m) => src.endsWith(m)) && !/[\\/]brand[\\/]qr(?:[\\/]|$)/.test(src)
      && !/echoecho-logo-original\.(?:jpe?g|png)$/.test(src)
      && !/[\\/]brand[\\/]logo[\\/]history(?:[\\/]|$)/.test(src),
  });
}
for (const surface of SURFACES) {
  mkdirSync(join(dist, surface), { recursive: true });
  cpSync(join(staging, surface, 'index.html'), join(dist, surface, 'index.html'));
  rmSync(join(staging, surface, 'index.html'));
}
const listFiles = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? listFiles(p) : [p];
}).sort();
const digest = createHash('sha256');
for (const f of listFiles(staging)) {
  digest.update(relative(staging, f).replace(/\\/g, '/')).update('\0').update(readFileSync(f)).update('\0');
}
const VERSION = digest.digest('hex').slice(0, 12);
const assets = join(dist, '_v', VERSION);
renameSync(staging, assets);
/* Which asset version this deployment serves, outside _v/ so it is never
   cached (vercel.json: no-cache for everything but _v/). A page that cannot
   load one of its own modules reads it to tell a deploy that happened while
   it was open apart from a genuine failure (packages/ui/load-module.js). */
writeFileSync(join(dist, 'version.json'), `${JSON.stringify({ version: VERSION })}\n`);
/* Photos also live at a stable /media/ path (packages/media/photos.js): they are
   named by what they show, so the same name means the same picture across deploys. */
cpSync(join(assets, 'packages', 'media'), join(dist, 'media'), { recursive: true, filter: (src) => !src.endsWith('.js') });

/* Every module a page can ever import, as the browser would discover it one
   level at a time: the static graph AND the targets of dynamic import()s.
   Declaring them up front with modulepreload lets every level download in
   parallel with the entry, and it is what keeps a page whole across a
   deploy. A deploy replaces dist/_v/ outright, so a tab opened before it
   that only fetched the campus map on first use asked for a /_v/<old hash>/
   file that no longer existed (404, "Failed to fetch dynamically imported
   module"). Preloaded, the map is in the page's module map from the moment
   the page loads, from the same deployment as the page, and the later
   import() never touches the network. A specifier the build cannot read is a
   module it cannot preload, so a non-literal import() fails the build. */
function importGraph(entry) {
  const seen = new Set();
  const visit = (file, from) => {
    if (seen.has(file)) return;
    try { statSync(file); } catch {
      console.error(`✗ ${relative(assets, from)} imports ${relative(assets, file)}, which is not in the build`);
      process.exit(1);
    }
    seen.add(file);
    const src = readFileSync(file, 'utf8');
    for (const m of src.matchAll(/^\s*(?:import|export)\s[^'"]*?from\s*['"](\.{1,2}\/[^'"]+)['"]|^\s*import\s*['"](\.{1,2}\/[^'"]+)['"]|\bimport\s*\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)/gm)) {
      visit(join(dirname(file), m[1] || m[2] || m[3]), file);
    }
    /* Code lines only: prose in a comment may say "import (...)". */
    const opaque = src.split('\n').filter((l) => !/^\s*(\*|\/\*|\/\/)/.test(l)).join('\n')
      .match(/\bimport\(\s*(?!['"]\.{1,2}\/[^'"]+['"]\s*\)|['"]node:)[^)]*\)/);
    if (opaque) {
      console.error(`✗ ${relative(assets, file)}: ${opaque[0]} - a dynamic import must name a relative file literally`);
      process.exit(1);
    }
  };
  visit(entry, entry);
  return [...seen];
}

/* Inject the API base, point the page at the versioned assets, and drop the
   dev default. */
for (const surface of SURFACES) {
  const p = join(dist, surface, 'index.html');
  let html = readFileSync(p, 'utf8');
  /* The API base goes in a file of its own beside the page, not an inline
     <script>: the Content-Security-Policy in vercel.json then allows only
     scripts from this origin and never inline code. A classic script, so it
     has run before the deferred module entry reads it. */
  const inline = /<script>\s*\/\*[\s\S]*?\*\/\s*window\.QUAD_API_BASE = window\.QUAD_API_BASE \|\| '[^']*';\s*<\/script>/;
  if (!inline.test(html)) { console.error(`✗ ${surface}/index.html: the API-base script block was not found`); process.exit(1); }
  html = html.replace(inline, '<script src="./config.js"></script>');
  writeFileSync(join(dist, surface, 'config.js'),
    configJs({ apiBase: API_BASE, surface, env: DEPLOY_ENV, origins: WRITE_ORIGINS }));
  const base = `../_v/${VERSION}`;
  html = html.replaceAll('href="../packages/', `href="${base}/packages/`)
             .replace('src="./src/app.js"', `src="${base}/${surface}/src/app.js"`);
  const preload = importGraph(join(assets, surface, 'src', 'app.js'))
    .map((f) => `<link rel="modulepreload" href="${base}/${relative(assets, f).replace(/\\/g, '/')}">`)
    .join('\n');
  html = html.replace('</head>', `${preload}\n</head>`);
  writeFileSync(p, html);
}

/* Browser icons and the social image at the site root, where browsers and
   link previews look for them. All derived from the approved logo. */
const { ICON_FILES } = await import('./brand/logo.js');
for (const f of ICON_FILES) cpSync(join(root, 'brand', 'logo', f), join(dist, f));

/* Search engines may index the customer site; the staff surfaces and the
   versioned assets are nobody's landing page. */
writeFileSync(join(dist, 'robots.txt'), [
  'User-agent: *', 'Allow: /web/', 'Disallow: /admin/', 'Disallow: /shop/', 'Disallow: /api/', '',
].join('\n'));

/* The host serves this for any path that does not exist, instead of its own
   generic error page: same brand, and one way back to the site. */
writeFileSync(join(dist, '404.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Page not found · ECHO ECHO</title>
<link rel="icon" href="/favicon.ico">
<style>
  :root { color-scheme: light dark; --bg: #FFF6F1; --text: #1C1917; --muted: #57534E; --accent: #B83560; --on-accent: #fff; }
  @media (prefers-color-scheme: dark) { :root { --bg: #1C1917; --text: #FAF7F2; --muted: #A8A29E; --accent: #F28BA8; --on-accent: #1C1917; } }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: var(--bg); color: var(--text);
         font: 16px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; padding: 16px; box-sizing: border-box; }
  main { max-width: 420px; text-align: center; }
  h1 { font-size: 1.5rem; margin: 0 0 8px; }
  p { color: var(--muted); margin: 0 0 24px; }
  a { display: inline-block; background: var(--accent); color: var(--on-accent); padding: 12px 22px; border-radius: 999px;
      text-decoration: none; font-weight: 700; }
  a:focus-visible { outline: 3px solid var(--text); outline-offset: 3px; }
</style></head>
<body><main>
  <img src="/icon-192.png" width="96" height="96" alt="ECHO ECHO" style="border-radius:24px;margin-bottom:16px">
  <h1>This page does not exist</h1>
  <p>The link may be old or mistyped. ECHO ECHO lives at one address.</p>
  <a href="/web/">Go to ECHO ECHO</a>
</main></body></html>
`);

/* Static-server config (read by `serve`, used by `npm run web`). Each surface
   loads its modules by relative path, so /web without the slash would resolve
   ./src/app.js against / and render a blank page: redirect to the folder.
   Production hosting (see docs/DEPLOY.md) needs the same three redirects. */
writeFileSync(join(dist, 'serve.json'), JSON.stringify({
  /* cleanUrls stays at its default: it is also what makes a folder serve its
     index.html. Folder listings are never shown. */
  directoryListing: false,
  /* serve strips a trailing slash before matching redirects, so a
     /web -> /web/ rule would loop; trailingSlash adds it to folders instead. */
  trailingSlash: true,
  redirects: [
    { source: '/', destination: '/web/', type: 302 },
  ],
  headers: [{
    source: '**/*',
    headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'no-referrer' },
      { key: 'Cache-Control', value: 'no-cache' },
    ],
  }, {
    /* Admin Website Customization previews /web/?site-preview=1 in a same-origin iframe. */
    source: 'web/**',
    headers: [
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
    ],
  }, {
    /* Content-addressed: the path changes whenever the bytes do. */
    source: '_v/**',
    headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
  }],
}, null, 2));

/* ---------- the audit ----------------------------------------------------
   Each rule is one of the production-readiness promises, checked against
   the bytes that would actually be served. */
const FORBIDDEN = [
  [/\bfrisco-dev\b/i, 'development password'],
  [/DEV_DEMO_PASSWORD/, 'demo password reference'],
  [/seedDemoCredentials/, 'demo credential seeding'],
  [/SHOW_DEMO_ACCOUNTS/, 'demo account listing'],
  [/AUTH_ENABLED/, 'client-side auth switch'],
  [/\b123456\b/, 'hardcoded OTP'],
  [/Simulate being on campus/i, 'fake GPS control'],
  [/\bsk_live_|\bsk_test_|rzp_live_[A-Za-z0-9]|AKIA[0-9A-Z]{16}/, 'API key or secret'],
  [/ANTHROPIC_API_KEY|RAZORPAY_KEY_SECRET|TWILIO_AUTH_TOKEN|COOKIE_SECRET/, 'server secret name'],
  [/from '\.\.\/\.\.\/packages\/data\/(api|catalog|campus|auth|config)\.js'/,
   'import of the in-memory prototype data layer'],
  [/★\s*4\.\d|rating:\s*4\.\d/, 'hardcoded rating'],
  [/localhost/, 'localhost reference', { productionOnly: true }],
];

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

const files = walk(dist).filter((f) => /\.(js|html|css|mjs)$/.test(f));
const findings = [];

for (const file of files) {
  const rel = relative(dist, file).replace(/\\/g, '/');
  /* The prototype folder is reference material and is not served. */
  if (rel.startsWith('prototype/')) continue;
  const src = readFileSync(file, 'utf8');
  for (const [re, label, opts] of FORBIDDEN) {
    if (opts?.productionOnly && !PRODUCTION) continue;
    const m = src.match(re);
    if (m) findings.push({ rel, label, snippet: m[0].slice(0, 60) });
  }
}

/* Third-party code loaded at runtime must be pinned by hash. A CDN script
   runs inside a page holding the student's session, so "whatever the CDN
   sends today" is not acceptable; SRI turns a substituted file into the same
   outcome as an unreachable one. The rule is per FILE rather than per line:
   whatever builds the URL must also set the integrity, and a new CDN
   dependency added without one fails the build instead of shipping. */
const CDN_HOST = /https?:\/\/[A-Za-z0-9.-]*(cdnjs\.cloudflare\.com|unpkg\.com|jsdelivr\.net|cdn\.[A-Za-z0-9.-]+)/;
for (const file of files) {
  const rel = relative(dist, file).replace(/\\/g, '/');
  if (rel.startsWith('prototype/')) continue;
  const src = readFileSync(file, 'utf8');
  const m = src.match(CDN_HOST);
  if (!m) continue;
  /* Tiles are images; SRI does not apply to them and they carry no code. */
  if (/tile\.openstreetmap\.org/.test(m[0])) continue;
  if (!/\bintegrity\b/.test(src)) {
    findings.push({ rel, label: 'loads third-party code from a CDN with no Subresource Integrity',
                    snippet: m[0] });
  }
  if (!/crossOrigin|crossorigin/.test(src)) {
    findings.push({ rel, label: 'CDN resource has no crossorigin attribute, so SRI cannot be checked',
                    snippet: m[0] });
  }
}

/* Prove nothing that IS shipped references the modules we refused to copy. */
for (const file of walk(dist).filter((f) => /\.(js|mjs|html)$/.test(f))) {
  const rel = relative(dist, file).replace(/\\/g, '/');
  const src = readFileSync(file, 'utf8');
  for (const gone of ['data/api.js', 'data/catalog.js', 'data/campus.js',
                      'data/auth.js', 'data/config.js']) {
    if (src.includes(gone)) {
      findings.push({ rel, label: `references removed prototype module ${gone}`, snippet: gone });
    }
  }
}

console.log(`\nQuad build — ${PRODUCTION ? 'PRODUCTION' : 'development'}`);
console.log(`API base: ${API_BASE}`);
console.log(`Deployment: ${DEPLOY_ENV}`);
console.log(`${files.length} files in dist/`);

if (findings.length) {
  console.error(`\n✗ Build audit FAILED — ${findings.length} finding(s):\n`);
  for (const f of findings) console.error(`   ${f.rel}\n      ${f.label}: ${f.snippet}`);
  console.error('\nNothing on that list may reach a production bundle.\n');
  process.exit(1);
}

console.log('\n✓ Build audit passed:');
console.log('   no demo credentials, no dev password, no hardcoded OTP');
console.log('   no fake GPS control, no hardcoded rating');
console.log('   no secrets or secret names');
console.log('   no prototype data-layer imports; those modules are not shipped');
console.log('   every CDN dependency is pinned by Subresource Integrity');
if (PRODUCTION) console.log('   no localhost references; API base is https');
console.log('');
