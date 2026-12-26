import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

const loader = "@cornerstonejs/dicom-image-loader"
const vtk = "@cornerstonejs/tools > @kitware/vtk.js"

export default defineConfig({
  plugins: [react()],
  // Vite 5 defaults to IIFE, which cannot split the decoder worker into chunks.
  worker: { format: "es" },
  optimizeDeps: {
    // Keep the worker URL relative to the loader and pre-bundle its CommonJS dependencies.
    exclude: [loader],
    include: [
      `${loader} > dicom-parser`,
      `${loader} > @cornerstonejs/codec-charls/decodewasmjs`,
      `${loader} > @cornerstonejs/codec-libjpeg-turbo-8bit/decodewasmjs`,
      `${loader} > @cornerstonejs/codec-openjpeg/decodewasmjs`,
      `${loader} > @cornerstonejs/codec-openjph/wasmjs`,
      `${vtk} > fast-deep-equal`,
      `${vtk} > seedrandom`,
    ],
  },
})
