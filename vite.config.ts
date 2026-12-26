import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const imageLoader = '@cornerstonejs/dicom-image-loader'

export default defineConfig({
  plugins: [react()],
  // The 2.x tools reference an optional converter this viewer does not use.
  worker: { format: 'es', rolldownOptions: { external: ['@icr/polyseg-wasm'] } },
  // Only the dev server needs this. It bundles each dependency before it serves
  // it, and the image loader then no longer finds its worker and .wasm files.
  // So the loader is left out, and its CommonJS dependencies are named instead.
  optimizeDeps: {
    exclude: [imageLoader],
    include: [
      `${imageLoader} > dicom-parser`,
      `${imageLoader} > @cornerstonejs/codec-charls/decodewasmjs`,
      `${imageLoader} > @cornerstonejs/codec-libjpeg-turbo-8bit/decodewasmjs`,
      `${imageLoader} > @cornerstonejs/codec-openjpeg/decodewasmjs`,
      `${imageLoader} > @cornerstonejs/codec-openjph/wasmjs`,
    ],
  },
})
