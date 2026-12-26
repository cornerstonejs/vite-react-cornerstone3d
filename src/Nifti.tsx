import { cache, Enums, imageLoader, type RenderingEngine, type Types } from '@cornerstonejs/core'
import { createNiftiImageIdsAndCacheMetadata } from '@cornerstonejs/nifti-volume-loader'
import Viewport from './Viewport'

const scan = 'https://ohif-assets-new.s3.us-east-1.amazonaws.com/nifti/CTACardio.nii.gz'

async function showNifti(engine: RenderingEngine, element: HTMLDivElement, signal: AbortSignal) {
  // The 2.x metadata helper can stay pending on network errors. Download once
  // and give the header reader and the pixel loader the same local file.
  const response = await fetch(scan, { signal })
  if (!response.ok || !response.body) throw new Error(`NIfTI request failed (${response.status})`)
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'))
  const file = await new Response(stream).blob()
  // The 2.x loader waits for a full 540-byte header buffer.
  if (file.size < 540) throw new Error('Incomplete NIfTI file')
  if (signal.aborted) return

  const url = URL.createObjectURL(file)
  try {
    const imageIds = await createNiftiImageIdsAndCacheMetadata({ url: `nifti:${url}` })
    if (signal.aborted) return
    const middle = Math.floor(imageIds.length / 2)
    // In 2.x, setStack can resolve even when the image fails to decode.
    const image = await imageLoader.loadImage(imageIds[middle])
    if (signal.aborted) return
    cache.putImageSync(imageIds[middle], image)
    engine.enableElement({ viewportId: 'nifti', type: Enums.ViewportType.STACK, element })
    const viewport = engine.getViewport('nifti') as Types.IStackViewport
    await viewport.setStack(imageIds, middle)
  } finally {
    URL.revokeObjectURL(url)
  }
}

export default function Nifti() {
  return <Viewport show={showNifti} />
}
