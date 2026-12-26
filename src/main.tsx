import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { imageLoader, init, type Types } from '@cornerstonejs/core'
import { init as initDicomLoader } from '@cornerstonejs/dicom-image-loader'
import { cornerstoneNiftiImageLoader } from '@cornerstonejs/nifti-volume-loader'
import { init as initTools } from '@cornerstonejs/tools'
import App from './App'
import './index.css'

init()
initTools()
initDicomLoader({ maxWebWorkers: 1 })
imageLoader.registerImageLoader(
  'nifti',
  cornerstoneNiftiImageLoader as unknown as Types.ImageLoaderFn,
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
