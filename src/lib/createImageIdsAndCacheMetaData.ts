import { cache } from "@cornerstonejs/core"
import { wadors, type Types } from "@cornerstonejs/dicom-image-loader"

const root = "https://d14fa38qiwhyfd.cloudfront.net/dicomweb"
const study = "1.3.6.1.4.1.14519.5.2.1.7009.2403.334240657131972136850343327463"
const series = "1.3.6.1.4.1.14519.5.2.1.7009.2403.226151125820845824875394858561"
const seriesUrl = `${root}/studies/${study}/series/${series}`

// Each instance of this CT series contains a single frame.
export default async function createImageIdsAndCacheMetaData(signal: AbortSignal) {
  const response = await fetch(`${seriesUrl}/metadata`, { signal })
  if (!response.ok) {
    throw new Error(`DICOM metadata request failed (HTTP ${response.status}).`)
  }

  const instances: Types.WADORSMetaData[] = await response.json()
  const imageIds = instances.map((instance) => {
    const uid = instance["00080018"]?.Value
    if (!Array.isArray(uid) || !uid[0]) {
      throw new Error("Missing DICOM SOP Instance UID.")
    }
    return `wadors:${seriesUrl}/instances/${uid[0]}/frames/1`
  })

  signal.throwIfAborted()
  instances.forEach((instance, index) => {
    wadors.metaDataManager.add(imageIds[index], instance)
  })

  signal.addEventListener("abort", () => {
    // Removing a volume stops queued requests. Frames already in flight still
    // need their metadata, and the same series might be opened again meanwhile.
    const frames = imageIds.map((id) => cache.getImageLoadObject(id)?.promise)
    Promise.allSettled(frames).then(() => {
      imageIds.forEach((id, index) => {
        if (wadors.metaDataManager.get(id) === instances[index]) {
          wadors.metaDataManager.remove(id)
        }
      })
    })
  }, { once: true })

  return imageIds
}
