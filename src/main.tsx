import React from "react"
import ReactDOM from "react-dom/client"
import { imageLoader, init as initCore } from "@cornerstonejs/core"
import { init as initDicom } from "@cornerstonejs/dicom-image-loader"
import { cornerstoneNiftiImageLoader } from "@cornerstonejs/nifti-volume-loader"
import { addTool, init as initTools, StackScrollTool } from "@cornerstonejs/tools"
import App from "./App"
import "./index.css"

// Loaders and tool definitions are shared by every React mount.
initCore()
initDicom({ maxWebWorkers: 1 })
imageLoader.registerImageLoader("nifti", cornerstoneNiftiImageLoader)
initTools()
addTool(StackScrollTool)

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
