import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import {
  HashRouter,
  NavLink,
  Link,
  Route,
  Routes,
  Navigate,
  useNavigate,
  useLocation,
} from 'react-router-dom'
import { Github, Menu, X, Upload, LoaderCircle } from 'lucide-react'
import Home from './components/home'
import { initialDraft, templates } from './library'
const Editor = lazy(() => import('./components/latex'))
const Review = lazy(() => import('./components/enhance'))

function Studio() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [draft, setDraft] = useState(initialDraft)
  const [pdf, setPdf] = useState(null)
  const [saved, setSaved] = useState(true)
  const [menu, setMenu] = useState(false)
  const [error, setError] = useState('')
  const file = useRef()
  const [version, setVersion] = useState(0)
  const edited = !templates.some((t) => t.source === draft.source)

  useEffect(() => {
    try {
      localStorage.setItem('rim:draft', JSON.stringify(draft))
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }, [draft])
  useEffect(() => {
    setMenu(false)
    window.scrollTo(0, 0)
    setError('')
  }, [pathname])

  function start(name, source) {
    if (
      edited &&
      draft.source !== source &&
      !window.confirm(
        'Replace your current draft with ' +
          name +
          '? Download your current .tex file first if you want to keep it.',
      )
    )
      return
    setError('')
    setDraft({ name, source })
    setPdf(null)
    setVersion((v) => v + 1)
    navigate('/latex')
  }
  async function importSource(e) {
    const item = e.target.files[0]
    e.target.value = ''
    if (!item) return
    try {
      if (!/\.(tex|txt)$/i.test(item.name) || item.size > 1024 * 1024)
        throw Error('Choose a .tex or .txt file up to 1 MB.')
      const text = await item.text()
      if (!text.trim() || text.includes('\0'))
        throw Error('Choose a non-empty UTF-8 LaTeX document.')
      start(item.name.replace(/\.[^.]+$/, '') || 'Resume', text)
    } catch (err) {
      setError(err.message)
    }
  }
  const upload = (
    <button className="secondary" onClick={() => file.current.click()}>
      <Upload />
      Import .tex
    </button>
  )
  return (
    <>
      <header>
        <div className="bar">
          <Link className="brand" to="/">
            <img src="/mark.svg" alt="" />
            Resume.io
          </Link>
          <nav className={menu ? 'open' : ''} onClick={() => setMenu(false)}>
            <NavLink to="/" end>
              Templates
            </NavLink>
            <NavLink to="/latex">Editor</NavLink>
            <NavLink to="/enhance">Resume check</NavLink>
          </nav>
          <a
            className="github"
            href="https://github.com/Arhaan-Siddiquee/Resume.io"
            rel="noreferrer"
            target="_blank"
            aria-label="Project on GitHub"
          >
            <Github />
            <span>GitHub</span>
          </a>
          <button
            className="menu icon"
            aria-label="Toggle navigation"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <input
        ref={file}
        hidden
        type="file"
        accept=".tex,.txt"
        onChange={importSource}
      />
      {error && (
        <div className="alert floating" role="alert">
          {error}
          <button
            className="icon"
            aria-label="Dismiss"
            onClick={() => setError('')}
          >
            <X />
          </button>
        </div>
      )}
      <Suspense
        fallback={
          <div className="state">
            <LoaderCircle className="spin" />
            Loading…
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<Home {...{ start, upload, edited }} />} />
          <Route
            path="/latex"
            element={
              <Editor
                key={version}
                {...{ draft, setDraft, saved, upload, pdf, setPdf }}
              />
            }
          />
          <Route
            path="/enhance"
            element={
              <Review
                draft={draft}
                pdf={pdf?.source === draft.source ? pdf : null}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  )
}

export default function App() {
  return (
    <HashRouter>
      <Studio />
    </HashRouter>
  )
}
