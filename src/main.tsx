import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { imageLoader, init } from '@cornerstonejs/core'
import { init as initDicomLoader } from '@cornerstonejs/dicom-image-loader'
import { cornerstoneNiftiImageLoader } from '@cornerstonejs/nifti-volume-loader'
import { addTool, init as initTools } from '@cornerstonejs/tools'
import App from './App'
import { viewerTools } from './lib/tools'
import './index.css'

init()
initTools()
viewerTools.forEach(addTool)
initDicomLoader()
imageLoader.registerImageLoader('nifti', cornerstoneNiftiImageLoader)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
