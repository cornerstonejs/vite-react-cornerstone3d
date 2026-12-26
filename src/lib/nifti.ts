import { utilities } from "@cornerstonejs/core"
import { createNiftiImageIdsAndCacheMetadata } from "@cornerstonejs/nifti-volume-loader"

const url = "https://ohif-assets-new.s3.us-east-1.amazonaws.com/nifti/CTACardio.nii.gz"

export async function getNiftiImageIds() {
  const imageIds = await createNiftiImageIdsAndCacheMetadata({ url })
  // Keep one acquisition stack even if the sample is replaced by a 4D file.
  const { imageIdGroups } = utilities.splitImageIdsBy4DTags(imageIds)
  return imageIdGroups[0]
}
