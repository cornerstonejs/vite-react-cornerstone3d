import { utilities } from '@cornerstonejs/metadata'

const root = 'https://d14fa38qiwhyfd.cloudfront.net/dicomweb'
const study = '1.3.6.1.4.1.14519.5.2.1.7009.2403.334240657131972136850343327463'
const series = '1.3.6.1.4.1.14519.5.2.1.7009.2403.226151125820845824875394858561'

export default async function createImageIdsAndCacheMetaData(signal: AbortSignal) {
  const url = `${root}/studies/${study}/series/${series}`
  const response = await fetch(`${url}/metadata`, {
    signal,
    headers: { Accept: 'application/dicom+json' },
  })
  if (!response.ok) throw new Error(`Series metadata request failed (${response.status})`)

  const instances: Record<string, { Value?: string[] }>[] = await response.json()
  if (!instances.length) throw new Error('The series is empty')
  return instances.map((instance) => {
    const uid = instance['00080018']?.Value
    if (!Array.isArray(uid) || !uid[0]) throw new Error('Missing SOP Instance UID')
    const imageId = `wadors:${url}/instances/${uid[0]}/frames/1`
    utilities.addDicomWebInstance(imageId, instance)
    return imageId
  })
}
