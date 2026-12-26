import { cache, displaySetRegistry, Enums, type PlanarViewport } from '@cornerstonejs/core'
import { createNiftiImageIdsAndCacheMetadata } from '@cornerstonejs/nifti-volume-loader'
import createImageIdsAndCacheMetaData from './createImageIdsAndCacheMetaData'

export type Scan = 'DICOM' | 'NIfTI'

const niftiUrl = 'https://ohif-assets-new.s3.us-east-1.amazonaws.com/nifti/CTACardio.nii.gz'
const volumeId = 'cornerstoneStreamingImageVolume:ct'

export async function showScan(viewport: PlanarViewport, scan: Scan, signal: AbortSignal) {
  // Keep one display set per sample so switching back reuses its images.
  let imageIds = displaySetRegistry.get(scan)?.imageIds
  if (!imageIds) {
    imageIds =
      scan === 'DICOM'
        ? await createImageIdsAndCacheMetaData(signal)
        : await createNiftiImageIdsAndCacheMetadata({ url: niftiUrl })
    if (signal.aborted) return
    displaySetRegistry.add(scan, scan === 'DICOM' ? { imageIds, volumeId } : { imageIds })
  }

  if (scan === 'NIfTI') {
    await viewport.setDisplaySets({
      displaySetId: scan,
      options: { initialImageIdIndex: Math.floor(imageIds.length / 2) },
    })
    return
  }

  // The sagittal reconstruction needs the full CT series. The viewport starts
  // streaming it, and the callback below tells React when the last slice arrives.
  await viewport.setDisplaySets({
    displaySetId: scan,
    options: { orientation: Enums.OrientationAxis.SAGITTAL },
  })
  if (signal.aborted) return
  const volume = cache.getVolume(volumeId)
  if (!volume) throw new Error('The CT volume is unavailable')
  await new Promise<void>((resolve, reject) => {
    volume.load(() => {
      if (volume.loadStatus?.loaded) resolve()
      else reject(new Error('Some CT images failed to load'))
    })
  })
}
