import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const imageLoader = '@cornerstonejs/dicom-image-loader'
const vtk = '@cornerstonejs/tools > @kitware/vtk.js'

export default defineConfig({
  plugins: [react()],
  // Keep the loader next to its worker and WebAssembly files in development.
  // Pre-bundle its CommonJS dependencies and those of vtk.js separately.
  optimizeDeps: {
    exclude: [imageLoader],
    include: [
      `${imageLoader} > dicom-parser`,
      `${imageLoader} > @cornerstonejs/codec-charls/decodewasmjs`,
      `${imageLoader} > @cornerstonejs/codec-libjpeg-turbo-8bit/decodewasmjs`,
      `${imageLoader} > @cornerstonejs/codec-openjpeg/decodewasmjs`,
      `${imageLoader} > @cornerstonejs/codec-openjph/wasmjs`,
      `${vtk} > fast-deep-equal`,
      `${vtk} > seedrandom`,
    ],
  },
})
