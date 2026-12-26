import { useState } from 'react'
import Viewport from './Viewport'
import type { Scan } from './lib/displaySets'

export default function App() {
  const [scan, setScan] = useState<Scan>('DICOM')
  return (
    <main>
      <h1>Cornerstone3D with React</h1>
      <button aria-pressed={scan === 'DICOM'} onClick={() => setScan('DICOM')}>
        DICOM
      </button>
      <button aria-pressed={scan === 'NIfTI'} onClick={() => setScan('NIfTI')}>
        NIfTI
      </button>
      <Viewport key={scan} scan={scan} />
    </main>
  )
}
