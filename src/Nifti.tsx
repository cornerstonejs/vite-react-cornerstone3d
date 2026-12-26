import { Enums, type RenderingEngine, type Types } from '@cornerstonejs/core'
import { createNiftiImageIdsAndCacheMetadata } from '@cornerstonejs/nifti-volume-loader'
import Viewport from './Viewport'

async function showNifti(engine: RenderingEngine, element: HTMLDivElement, signal: AbortSignal) {
  const imageIds = await createNiftiImageIdsAndCacheMetadata({
    url: 'https://ohif-assets-new.s3.us-east-1.amazonaws.com/nifti/CTACardio.nii.gz',
  })
  if (signal.aborted) return
  engine.enableElement({ viewportId: 'nifti', type: Enums.ViewportType.STACK, element })
  const viewport = engine.getViewport('nifti') as Types.IStackViewport
  await viewport.setStack(imageIds, Math.floor(imageIds.length / 2))
}

export default function Nifti() {
  return <Viewport show={showNifti} />
}
