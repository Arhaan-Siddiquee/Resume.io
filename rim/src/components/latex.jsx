import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Download,
  Copy,
  Check,
  Play,
  LoaderCircle,
  FileCode2,
  FileCheck,
  BookOpen,
  AlertCircle,
} from 'lucide-react'
import { compile } from '../compiler'
import { download, templates } from '../library'
import Preview from './preview'
import Source from './source'

function diagnostics(result) {
  const lines = result.log?.split('\n') || []
  const index = lines.findIndex((x) => /^(?:!|.*\.tex:\d+:)/.test(x))
  return [
    result.error || 'Could not typeset this document.',
    index >= 0
      ? lines
          .slice(index + (lines[index] === result.error ? 1 : 0), index + 5)
          .join('\n')
      : '',
  ]
    .join('\n')
    .trim()
}

export default function Editor({
  draft,
  setDraft,
  saved,
  upload,
  pdf,
  setPdf,
}) {
  const { source, name } = draft
  const editor = useRef()
  const guide = useRef()
  const [tab, setTab] = useState('edit')
  const [run, setRun] = useState(0)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [copy, setCopy] = useState('')
  const [auto, setAuto] = useState(true)
  const manual = useRef(false)
  const current = pdf?.source === source
  const starter = templates.find((t) => t.source === source)
  const line = Number(error.match(/\.tex:(\d+):/)?.[1])
  function jump() {
    setTab('edit')
    requestAnimationFrame(() => {
      const view = editor.current
      if (!view || line > view.state.doc.lines) return
      view.dispatch({
        selection: { anchor: view.state.doc.line(line).from },
        scrollIntoView: true,
      })
      view.focus()
    })
  }
  function build() {
    manual.current = true
    setRun((n) => n + 1)
  }
  useEffect(() => {
    function keys(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault()
        build()
      }
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [])
  useEffect(() => {
    setError('')
    setStatus('')
    if (!source.trim()) {
      setError('Add LaTeX source or import a .tex file.')
      return
    }
    const requested = manual.current
    if (!requested && (!auto || current)) return
    let stale = false
    const timer = setTimeout(
      async () => {
        manual.current = false
        setStatus('Preparing compiler…')
        try {
          const r = await compile(
            source,
            (s) => {
              if (!stale) setStatus(s)
            },
            () => stale,
          )
          if (stale) return
          if (!r?.success || !r.pdf) {
            setError(diagnostics(r))
            return
          }
          setPdf({ source, bytes: r.pdf })
        } catch (e) {
          if (!stale)
            setError(
              'Build failed. Check your connection and recompile. ' + e.message,
            )
        } finally {
          if (!stale) setStatus('')
        }
      },
      requested ? 0 : 650,
    )
    return () => {
      clearTimeout(timer)
      stale = true
    }
  }, [source, run, auto, current, setPdf])
  async function copyTex() {
    try {
      await navigator.clipboard.writeText(source)
      setCopy('Copied')
    } catch {
      setCopy('Copy failed. Select the source and copy manually.')
    }
    setTimeout(() => setCopy(''), 2600)
  }
  return (
    <main className={'workspace ' + tab}>
      <div className="tools between">
        <div className="filename">
          <FileCode2 />
          <strong>{name}.tex</strong>
          <small>{saved ? 'Saved locally' : 'Unsaved · export .tex'}</small>
        </div>
        <div className="actions">
          {upload}
          <button
            className="secondary"
            onClick={() =>
              download(source, name + '.tex', 'text/plain;charset=utf-8')
            }
          >
            <Download />
            .tex
          </button>
          <button
            className="secondary"
            disabled={!current}
            onClick={() =>
              download(pdf.bytes, name + '.pdf', 'application/pdf')
            }
          >
            <Download />
            Download PDF
          </button>
          <button
            className="primary"
            title="Ctrl / ⌘ + Enter"
            disabled={!!status || !source.trim()}
            onClick={build}
          >
            {status ? <LoaderCircle className="spin" /> : <Play />}Recompile
          </button>
        </div>
      </div>
      <div className="switch">
        <button aria-pressed={tab === 'edit'} onClick={() => setTab('edit')}>
          Source
        </button>
        <button aria-pressed={tab === 'view'} onClick={() => setTab('view')}>
          PDF preview
        </button>
      </div>
      <div className="panels">
        <section className="sourcePanel pane">
          <div className="paneHead between">
            <b>LaTeX source</b>
            <div className="actions">
              <label>
                <input
                  type="checkbox"
                  checked={auto}
                  onChange={(e) => setAuto(e.target.checked)}
                />
                Auto-build
              </label>
              <button
                className="icon"
                aria-label="Editor guide"
                title="Editor guide"
                onClick={() => guide.current.showModal()}
              >
                <BookOpen />
              </button>
              <button
                className="icon"
                aria-label="Copy source"
                title="Copy source"
                onClick={copyTex}
              >
                {copy === 'Copied' ? <Check /> : <Copy />}
              </button>
            </div>
          </div>
          <Source source={source} editor={editor} onChange={setDraft} />
          {copy && (
            <div role="status" className="toast">
              {copy}
            </div>
          )}
        </section>
        <section className="previewPanel pane">
          <div className="paneHead">
            <b>PDF preview</b>
          </div>
          {pdf ? (
            <Preview bytes={pdf.bytes} />
          ) : starter ? (
            <div className="paper">
              <img src={starter.cover} alt="Template preview" />
            </div>
          ) : (
            <div className="state">
              <BookOpen />
              Your PDF will appear here
            </div>
          )}
        </section>
      </div>
      <div className="editorFoot between">
        <span role="status">
          {status ? (
            <LoaderCircle className="spin" />
          ) : error ? (
            <AlertCircle />
          ) : current ? (
            <Check />
          ) : null}
          {status ||
            (error
              ? 'Build issue'
              : current
                ? 'PDF up to date'
                : auto
                  ? 'Waiting for edits…'
                  : 'Auto-build off')}
          {pdf && !current ? ' · Preview shows the previous build' : ''}
        </span>
        {current && (
          <Link to="/enhance">
            <FileCheck />
            Check resume
          </Link>
        )}
      </div>
      {error && (
        <div role="alert" className="alert">
          {line > 0 && (
            <button className="jump" onClick={jump}>
              Go to line {line}
            </button>
          )}
          {error}
        </div>
      )}
      <dialog ref={guide} aria-labelledby="guide-title">
        <h2 id="guide-title">Editor guide</h2>
        <p>
          Pick a template or import a single UTF-8 .tex file up to 1 MB. Your
          latest draft is stored in this browser. Download the source to keep a
          separate copy.
        </p>
        <p>
          Replace the example text between <code>{'\\begin{document}'}</code>{' '}
          and <code>{'\\end{document}'}</code>. Keep the commands and braces
          around each field.
        </p>
        <p>
          Use <code>{'\\textbf{bold}'}</code> for emphasis,{' '}
          <code>{'\\item'}</code> for list entries and <code>{'\\%'}</code>,{' '}
          <code>{'\\&'}</code> or <code>{'\\_'}</code> for special characters.
        </p>
        <p>
          The first build needs internet access for TeX Live and fonts. The
          source compiles in your browser. Press Ctrl or ⌘ + Enter to rebuild.
          Fix the first reported error if the preview stops updating.
        </p>
        <button className="primary" onClick={() => guide.current.close()}>
          Back to editor
        </button>
      </dialog>
    </main>
  )
}
