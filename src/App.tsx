import { useState } from 'react'
import { cache, Enums, volumeLoader, type RenderingEngine, type Types } from '@cornerstonejs/core'
import createImageIdsAndCacheMetaData from './lib/createImageIdsAndCacheMetaData'
import Nifti from './Nifti'
import Viewport from './Viewport'

async function showDicom(engine: RenderingEngine, element: HTMLDivElement, signal: AbortSignal) {
  const imageIds = await createImageIdsAndCacheMetaData(signal)
  if (signal.aborted) return
  const volumeId = 'ctVolume'
  const volume = await volumeLoader.createAndCacheVolume(volumeId, { imageIds })
  if (signal.aborted) return
  // The volume's GPU texture belongs to this rendering engine.
  signal.addEventListener('abort', () => cache.removeVolumeLoadObject(volumeId), { once: true })
  engine.enableElement({
    viewportId: 'ct',
    element,
    type: Enums.ViewportType.ORTHOGRAPHIC,
    defaultOptions: { orientation: Enums.OrientationAxis.SAGITTAL },
  })
  const viewport = engine.getViewport('ct') as Types.IVolumeViewport
  await viewport.setVolumes([{ volumeId }])
  if (signal.aborted) return
  await new Promise<void>((resolve, reject) => {
    volume.load((result) => {
      const { framesLoaded } = result as { framesLoaded: number }
      if (framesLoaded === imageIds.length) resolve()
      else reject(new Error('Some CT images failed to load'))
    })
  })
}

export default function App() {
  const [nifti, setNifti] = useState(false)
  return (
    <main>
      <h1>Cornerstone3D with React</h1>
      <button aria-pressed={!nifti} onClick={() => setNifti(false)}>
        DICOM
      </button>
      <button aria-pressed={nifti} onClick={() => setNifti(true)}>
        NIfTI
      </button>
      {nifti ? <Nifti /> : <Viewport show={showDicom} />}
    </main>
  )
}
