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

export default defineConfig({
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
