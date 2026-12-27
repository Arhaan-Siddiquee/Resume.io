import { useEffect, useRef, useState } from 'react'
import {
  Check,
  ArrowRight,
  Upload,
  FileText,
  Volume2,
  Square,
  Download,
  CircleAlert,
} from 'lucide-react'
import { review } from '../review'
import { extractText } from '../pdf'
import { download } from '../library'

export default function Review({ pdf, draft }) {
  const [text, setText] = useState('')
  const [job, setJob] = useState('')
  const [file, setFile] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [reading, setReading] = useState(false)
  const [result, setResult] = useState(null)
  const picker = useRef()
  const report = useRef()
  const speech = window.speechSynthesis
  useEffect(() => () => speech?.cancel(), [speech])
  function reset() {
    setResult(null)
    speech?.cancel()
    setReading(false)
    setError('')
  }
  async function load(item) {
    reset()
    setFile('')
    setText('')
    setBusy(true)
    try {
      if (item.size > 10 * 1024 * 1024) throw Error('Choose a PDF under 10 MB.')
      const content = await extractText(
        item.bytes instanceof Uint8Array
          ? item.bytes
          : new Uint8Array(await item.arrayBuffer()),
      )
      setText(content)
      setFile(item.name)
    } catch (e) {
      setError(
        e.name === 'PasswordException'
          ? 'Unlock your PDF before uploading.'
          : e.name === 'InvalidPDFException'
            ? 'This PDF could not be opened. Try exporting it again.'
            : e.message,
      )
    } finally {
      setBusy(false)
    }
  }
  const passed = result?.checks.filter((c) => c[1]).length
  const count = result ? result.found.length + result.missing.length : 0
  const summary = result
    ? [
        'Resume check',
        passed + ' of ' + result.checks.length + ' checks passed.',
        ...result.checks.map(
          ([title, ok, tip]) => title + ' — ' + (ok ? 'Detected.' : tip),
        ),
        ...(count
          ? [
              'Matched terms — ' + (result.found.join(', ') || 'None'),
              'Missing terms — ' + (result.missing.join(', ') || 'None'),
            ]
          : []),
      ].join('\n')
    : ''
  function read() {
    if (reading) {
      speech.cancel()
      setReading(false)
      return
    }
    const voice = new SpeechSynthesisUtterance(summary)
    voice.onend = () => setReading(false)
    voice.onerror = () => {
      setReading(false)
    }
    setReading(true)
    speech.speak(voice)
  }
  return (
    <main className="review shell">
      <div className="eyebrow">
        <i />
        Resume check
      </div>
      <h1>
        Review your <em>resume.</em>
      </h1>
      <p>
        Check your PDF’s text and compare it with a job description. Analysis
        runs in this browser.
      </p>
      <div className="forms">
        <section>
          <h3>1. Resume</h3>
          <div className="actions">
            <button
              className="secondary"
              disabled={busy}
              onClick={() => picker.current.click()}
            >
              <Upload />
              Choose PDF
            </button>
            <input
              type="file"
              accept=".pdf,application/pdf"
              hidden
              ref={picker}
              onChange={(e) => {
                if (e.target.files[0]) load(e.target.files[0])
                e.target.value = ''
              }}
            />
            {pdf && (
              <button
                className="secondary"
                disabled={busy}
                onClick={() => load({ ...pdf, name: draft.name + '.pdf' })}
              >
                <FileText />
                Use editor PDF
              </button>
            )}
          </div>
          <small>{file || 'Text-based PDF · 10 MB max'}</small>
          {error && (
            <div role="alert" className="alert">
              {error}
            </div>
          )}
          <textarea
            aria-label="Resume text"
            disabled={busy}
            value={text}
            onChange={(e) => {
              reset()
              setText(e.target.value)
              setFile('')
            }}
            placeholder={
              busy ? 'Reading PDF…' : 'Or paste your resume text here…'
            }
          />
        </section>
        <section>
          <h3>
            2. Job description <small>Optional</small>
          </h3>
          <p>Paste the job posting to see which terms appear in your resume.</p>
          <textarea
            aria-label="Job description"
            value={job}
            onChange={(e) => {
              reset()
              setJob(e.target.value)
            }}
            placeholder="Paste the role, skills and requirements…"
          />
        </section>
      </div>
      <button
        className="primary"
        disabled={busy || !text.trim()}
        onClick={() => {
          setResult(review(text, job))
          requestAnimationFrame(() =>
            report.current?.scrollIntoView({ block: 'start' }),
          )
        }}
      >
        Check resume
        <ArrowRight />
      </button>
      {result && (
        <section className="report" ref={report}>
          <div className="between">
            <h2>
              {passed} of {result.checks.length} checks passed
            </h2>
            <div className="actions">
              {speech && (
                <button className="secondary" onClick={read}>
                  {reading ? (
                    <>
                      <Square />
                      Stop
                    </>
                  ) : (
                    <>
                      <Volume2 />
                      Listen
                    </>
                  )}
                </button>
              )}
              <button
                className="secondary"
                onClick={() =>
                  download(summary, 'resume-review.txt', 'text/plain')
                }
              >
                <Download />
                Report
              </button>
            </div>
          </div>
          <p>
            {result.words} words · These checks look for common resume elements.
            They don’t predict an employer’s ATS score.
          </p>
          {result.checks.map(([title, ok, tip]) => (
            <div className={'check ' + (ok ? 'pass' : '')} key={title}>
              {ok ? <Check /> : <CircleAlert />}
              <strong>{title}</strong>
              <span>{ok ? 'Detected' : tip}</span>
            </div>
          ))}
          {job.trim() && (
            <>
              <h3>
                Keyword match{' '}
                {count > 0 && '· ' + result.found.length + ' of ' + count}
              </h3>
              {count ? (
                <>
                  <p>
                    Up to 30 frequent job terms, matched as whole words. Include
                    missing skills only if they reflect your experience.
                  </p>
                  <h4>Found</h4>
                  <div className="tags">
                    {result.found.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                    {!result.found.length && 'None'}
                  </div>
                  <h4>Missing</h4>
                  <div className="tags miss">
                    {result.missing.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                    {!result.missing.length && 'None'}
                  </div>
                </>
              ) : (
                <p>Add more specific requirements to compare terms.</p>
              )}
            </>
          )}
        </section>
      )}
    </main>
  )
}
