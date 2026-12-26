import { useEffect, useId, useRef, useState } from 'react'
import { Enums, RenderingEngine, type PlanarViewport } from '@cornerstonejs/core'
import { ToolGroupManager } from '@cornerstonejs/tools'
import { showScan, type Scan } from './lib/displaySets'
import { bindTools, leftButtonTools, selectTool } from './lib/tools'

export default function Viewport({ scan }: { scan: Scan }) {
  const id = useId()
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(leftButtonTools[0].name)
  const [message, setMessage] = useState('Loading images…')

  useEffect(() => {
    const element = ref.current!
    const controller = new AbortController()
    const { signal } = controller
    const engine = new RenderingEngine(id)
    engine.enableElement({ viewportId: id, type: Enums.ViewportType.PLANAR, element })
    bindTools(id)
    const observer = new ResizeObserver(() => engine.resize())
    observer.observe(element)

    async function open() {
      // Strict Mode can clean up the effect before the first request starts.
      await Promise.resolve()
      if (signal.aborted) return
      try {
        await showScan(engine.getViewport<PlanarViewport>(id), scan, signal)
        if (signal.aborted) return
        engine.render()
        setMessage('')
      } catch (error) {
        if (!signal.aborted) setMessage(`Could not load the images. ${String(error)}`)
      }
    }
    void open()
    return () => {
      controller.abort()
      observer.disconnect()
      ToolGroupManager.destroyToolGroup(id)
      engine.destroy()
    }
  }, [id, scan])

  return (
    <>
      <div>
        Left button:{' '}
        {leftButtonTools.map(({ name, label }) => (
          <button
            key={name}
            aria-pressed={active === name}
            onClick={() => {
              selectTool(id, active, name)
              setActive(name)
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <p>Wheel to scroll, middle drag to pan, right drag to zoom.</p>
      <div className="viewport" ref={ref} onContextMenu={(event) => event.preventDefault()} />
      <p role="status">{message}</p>
    </>
  )
}
