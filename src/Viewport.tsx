import { useEffect, useRef, useState } from 'react'
import { RenderingEngine } from '@cornerstonejs/core'

type Props = {
  show: (engine: RenderingEngine, element: HTMLDivElement, signal: AbortSignal) => Promise<void>
}

export default function Viewport({ show }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [message, setMessage] = useState('Loading images…')

  useEffect(() => {
    const element = ref.current!
    const controller = new AbortController()
    const { signal } = controller
    const engine = new RenderingEngine('viewer')
    const observer = new ResizeObserver(() => engine.resize())

    // Strict Mode may clean up this effect before the first request starts.
    async function open() {
      await Promise.resolve()
      if (signal.aborted) return
      try {
        await show(engine, element, signal)
        if (signal.aborted) return
        observer.observe(element)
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
      engine.destroy()
    }
  }, [show])

  return (
    <>
      <div className="viewport" ref={ref} />
      <p role="status">{message}</p>
    </>
  )
}
