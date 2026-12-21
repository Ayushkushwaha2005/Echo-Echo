/* Builds the motion layer into ../packages/fx/, where build.mjs picks it up
   like any other package. The OUTPUT is committed (the surfaces are plain ES
   modules and Vercel runs no install), so this only runs when the effects
   change:   npm run fx

   One entry, echo-fx.js: GSAP + Motion behaviour, loaded by every surface.
   Depth (the 3D feel) is CSS, in packages/design-system/elevate.css, so there
   is no canvas and nothing to render per frame.

   The earlier WebGL hero (Three.js / React Three Fiber) is kept, disabled, in
   fx/stage-archive/. */
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));

/* GSAP's console warnings quote https://gsap.com links. They are never fetched,
   but tools/frontend-qa.mjs (rightly) treats any https URL in a served bundle
   as something the Content-Security-Policy must allow. Rewrite them as plain
   text, and refuse to build if any other http(s) URL appears, so the check
   stays strict and a real third-party fetch can never slip in unnoticed. */
const ALLOWED_TEXT_URLS = /^https?:\/\/www\.w3\.org\//;
function inertVendorLinks() {
  return {
    name: 'echo-inert-vendor-links',
    /* After minification: only what actually ships is checked. */
    generateBundle(_options, bundle) {
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== 'chunk') continue;
        chunk.code = chunk.code
          .replace(/https:\/\/gsap\.com"/g, '(gsap.com)"')
          .replace(/https:\/\/gsap\.com\//g, 'gsap.com/');
        const left = (chunk.code.match(/https?:\/\/[^\s"'`)]+/g) || []).filter((u) => !ALLOWED_TEXT_URLS.test(u));
        if (left.length) this.error(`${chunk.fileName} names external URLs: ${[...new Set(left)].join(', ')}`);
      }
    },
  };
}

export default defineConfig({
  plugins: [inertVendorLinks()],
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    outDir: resolve(here, '../packages/fx'),
    emptyOutDir: true,
    target: 'es2022',
    minify: 'esbuild',
    sourcemap: false,
    modulePreload: false,
    reportCompressedSize: true,
    lib: {
      entry: { 'echo-fx': resolve(here, 'src/boot.js') },
      formats: ['es'],
    },
    rollupOptions: {
      output: { entryFileNames: '[name].js', chunkFileNames: 'chunk-[name]-[hash].js' },
    },
  },
});
