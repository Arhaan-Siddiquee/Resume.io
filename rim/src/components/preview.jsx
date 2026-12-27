import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react'
import { openPdf } from '../pdf'

export default function Preview({ bytes }) {
  const canvas = useRef()
  const [doc, setDoc] = useState(null)
  const [page, setPage] = useState(1)
  const [zoom, setZoom] = useState(100)
  const [error, setError] = useState('')
  useEffect(() => {
    let cancelled = false
    const task = openPdf(bytes)
    setError('')
    task.promise
      .then((next) => {
        if (!cancelled) {
          setDoc(next)
          setPage((p) => Math.min(p, next.numPages))
        }
      })
      .catch((e) => {
        if (!cancelled) setError(e.message)
      })
    return () => {
      cancelled = true
      task.destroy()
    }
  }, [bytes])
  useEffect(() => {
    if (!doc) return
    let cancelled = false,
      render
    async function draw() {
      const sheet = await doc.getPage(page)
      if (cancelled) return
      const viewport = sheet.getViewport({
        scale: Math.min(3, 1800 / sheet.getViewport({ scale: 1 }).width),
      })
      const target = canvas.current
      target.width = viewport.width
      target.height = viewport.height
      render = sheet.render({ canvas: target, viewport })
      await render.promise
    }
    draw().catch((e) => {
      if (!cancelled) setError(e.message)
    })
    return () => {
      cancelled = true
      render?.cancel()
    }
  }, [doc, page])
  return (
    <>
      <div className="zoom">
        <button
          className="icon"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
        >
          <ChevronLeft />
        </button>
        {page} / {doc?.numPages || '…'}
        <button
          className="icon"
          aria-label="Next page"
          disabled={!doc || page >= doc.numPages}
          onClick={() => setPage(page + 1)}
        >
          <ChevronRight />
        </button>
        <button
          className="icon"
          aria-label="Zoom out"
          disabled={zoom <= 50}
          onClick={() => setZoom(zoom - 25)}
        >
          <Minus />
        </button>
        <button title="Fit width" onClick={() => setZoom(100)}>
          {zoom}%
        </button>
        <button
          className="icon"
          aria-label="Zoom in"
          disabled={zoom >= 200}
          onClick={() => setZoom(zoom + 25)}
        >
          <Plus />
        </button>
      </div>
      <div className="paper">
        {error && <p role="alert">{error}</p>}
        <canvas
          ref={canvas}
          style={{ width: zoom + '%' }}
          aria-label={'Resume preview, page ' + page}
        />
      </div>
    </>
  )
}
