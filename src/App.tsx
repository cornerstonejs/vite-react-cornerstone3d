import { useEffect, useRef, useState } from "react"
import {
  cache,
  Enums,
  eventTarget,
  type PlanarViewport,
  RenderingEngine,
  type Types,
} from "@cornerstonejs/core"
import { displaySetRegistry } from "@cornerstonejs/metadata"
import {
  Enums as ToolEnums,
  StackScrollTool,
  ToolGroupManager,
} from "@cornerstonejs/tools"
import createImageIdsAndCacheMetaData from "./lib/createImageIdsAndCacheMetaData"
import { getNiftiImageIds } from "./lib/nifti"

const volumeId = "cornerstoneStreamingImageVolume:ct"
const viewportId = "viewer"
type Source = "DICOM" | "NIfTI"

function enableScrolling(engine: RenderingEngine) {
  const group = ToolGroupManager.createToolGroup(engine.id)
  if (!group) throw new Error("Could not create the scroll tool group.")
  group.addTool(StackScrollTool.toolName)
  group.addViewport(viewportId, engine.id)
  group.setToolActive(StackScrollTool.toolName, {
    bindings: [
      { mouseButton: ToolEnums.MouseBindings.Wheel },
      { mouseButton: ToolEnums.MouseBindings.Primary },
      { numTouchPoints: 1 },
    ],
  })
}

function App() {
  const [source, setSource] = useState<Source>("DICOM")
  const [attempt, setAttempt] = useState(0)
  const [slice, setSlice] = useState<{ index: number; count: number }>()
  const [ready, setReady] = useState(false)
  const [error, setError] = useState("")
  const elementRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<PlanarViewport>()

  useEffect(() => {
    const element = elementRef.current!
    const controller = new AbortController()
    const { signal } = controller
    const dicom = source === "DICOM"
    const displaySetId = dicom ? "ct-series" : "cta-cardio"
    let engine: RenderingEngine | undefined
    let imageIds: string[] = []
    const resize = new ResizeObserver(() => engine?.resize(true))

    setReady(false)
    setSlice(undefined)
    setError("")

    function onImage(event: Event) {
      if (!(event instanceof CustomEvent)) return
      const detail: Types.EventTypes.NewImageEventDetail = event.detail
      setSlice({ index: detail.sliceIndex, count: detail.numberOfSlices })
    }

    function onFailure({ detail }: Types.EventTypes.ImageLoadedFailedEvent) {
      if (imageIds.includes(detail.imageId)) {
        setError("An image could not be loaded.")
      }
    }

    async function open() {
      imageIds = dicom
        ? await createImageIdsAndCacheMetaData(signal)
        : await getNiftiImageIds()
      if (signal.aborted) return
      if (!imageIds?.length) throw new Error("No images found.")

      engine = new RenderingEngine()
      engine.enableElement({ viewportId, element, type: Enums.ViewportType.PLANAR })
      const viewport = engine.getViewport<PlanarViewport>(viewportId)
      const descriptor = dicom ? { imageIds, volumeId } : { imageIds }
      displaySetRegistry.add(displaySetId, descriptor)

      element.addEventListener(Enums.Events.NEW_IMAGE, onImage, { signal })
      eventTarget.addEventListener(Enums.Events.IMAGE_LOAD_FAILED, onFailure)
      await viewport.setDisplaySets({
        displaySetId,
        options: dicom
          ? { orientation: Enums.OrientationAxis.SAGITTAL }
          : { initialImageIdIndex: 0 },
      })
      if (signal.aborted) return

      enableScrolling(engine)
      viewportRef.current = viewport
      resize.observe(element)
      viewport.render()

      // A sagittal mount can finish while the source frames are still streaming.
      const volume = dicom ? cache.getVolume(volumeId) : undefined
      function finishLoading() {
        if (signal.aborted) return
        if (volume?.loadStatus && !volume.loadStatus.loaded) {
          setError("The CT volume is incomplete.")
        } else {
          setReady(true)
        }
      }
      if (volume?.loadStatus?.loading) volume.load(finishLoading)
      else finishLoading()
    }

    function close() {
      if (signal.aborted) return
      controller.abort()
      resize.disconnect()
      eventTarget.removeEventListener(Enums.Events.IMAGE_LOAD_FAILED, onFailure)
      viewportRef.current = undefined
      if (engine) {
        ToolGroupManager.destroyToolGroup(engine.id)
        engine.destroy()
        element.replaceChildren()
        displaySetRegistry.remove(displaySetId)
        if (dicom && cache.getVolumeLoadObject(volumeId)) {
          cache.removeVolumeLoadObject(volumeId)
        }
      }
    }

    open().catch((reason) => {
      if (signal.aborted) return
      setError(reason instanceof Error ? reason.message : "Could not open the study.")
      close()
    })
    return close
  }, [source, attempt])

  function changeSlice(index: number) {
    const viewport = viewportRef.current
    viewport?.setImageIdIndex(index).catch(() => {
      if (viewportRef.current === viewport) setError("Could not load the slice.")
    })
  }

  return (
    <main>
      <h1>Cornerstone3D</h1>
      <div className="sources" role="group" aria-label="Image source">
        <button aria-pressed={source === "DICOM"} onClick={() => setSource("DICOM")}>
          DICOM · Sagittal CT
        </button>
        <button aria-pressed={source === "NIfTI"} onClick={() => setSource("NIfTI")}>
          NIfTI · CTA Cardio
        </button>
      </div>
      <div className="viewport" ref={elementRef} />
      {error ? (
        <p role="alert">
          {error} <button onClick={() => setAttempt(attempt + 1)}>Retry</button>
        </p>
      ) : ready && slice ? (
        <label>
          Slice {slice.index + 1} of {slice.count}
          <input
            type="range"
            min={1}
            max={slice.count}
            value={slice.index + 1}
            onChange={(event) => changeSlice(event.currentTarget.valueAsNumber - 1)}
          />
        </label>
      ) : (
        <p role="status">Loading {source}…</p>
      )}
    </main>
  )
}

export default App
