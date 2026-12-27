import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  ArrowRight,
  ShieldCheck,
  Plus,
  FileText,
} from 'lucide-react'
import { templates } from '../library'

export default function Home({ start, upload, edited }) {
  return (
    <main className="home shell">
      <section className="hero">
        <div>
          <div className="eyebrow">
            <i />
            LaTeX resume studio
          </div>
          <h1>
            Your resume,
            <br />
            typeset in <em>LaTeX.</em>
          </h1>
          <p>
            Start with a template, edit the source and see the finished PDF side
            by side.
          </p>
          <div className="actions">
            <Link className="primary" to="/latex">
              {edited ? 'Resume editing' : 'Open editor'}
              <ArrowRight />
            </Link>
            {upload}
          </div>
        </div>
        <img
          className="art"
          src="/typeset.svg"
          alt="LaTeX source turning into a formatted resume"
        />
      </section>
      <section className="catalog">
        <div className="between">
          <h2>Choose a template</h2>
          <button
            className="text"
            onClick={() =>
              start(
                'Untitled',
                '\\documentclass[11pt]{article}\n\\pagestyle{empty}\n\n\\begin{document}\n\nYour name\n\n\\end{document}\n',
              )
            }
          >
            <Plus />
            Start blank
          </button>
        </div>
        <div className="cards">
          {templates.map((t) => (
            <button
              key={t.name}
              className="template"
              onClick={() => start(t.name, t.source)}
            >
              <div style={{ background: t.color }}>
                <img src={t.cover} alt="" />
              </div>
              <span className="between">
                <span>
                  <strong>{t.name}</strong>
                  <small>{t.label}</small>
                </span>
                <ArrowUpRight />
              </span>
            </button>
          ))}
        </div>
      </section>
      <footer>
        <span>
          <ShieldCheck />
          Drafts stay in this browser
        </span>
        <Link to="/enhance">
          <FileText />
          Check an existing PDF
          <ArrowRight />
        </Link>
      </footer>
    </main>
  )
}
