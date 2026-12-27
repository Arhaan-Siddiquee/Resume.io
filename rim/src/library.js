import classic from './templates/classic.tex?raw'
import modern from './templates/modern.tex?raw'
import academic from './templates/academic.tex?raw'
import minimal from './templates/minimal.tex?raw'

export const templates = [
  { name: 'Classic', source: classic, label: 'Engineering', color: '#f6dfc8' },
  { name: 'Modern', source: modern, label: 'Design', color: '#dce6fa' },
  { name: 'Academic', source: academic, label: 'Research', color: '#dceae0' },
  { name: 'Minimal', source: minimal, label: 'Business', color: '#e7e1f3' },
].map((t) => ({ ...t, cover: '/' + t.name.toLowerCase() + '.webp' }))

export function download(data, filename, type) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([data], { type }))
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}

export function initialDraft() {
  try {
    const saved = JSON.parse(localStorage.getItem('rim:draft'))
    if (typeof saved?.source === 'string' && typeof saved.name === 'string')
      return saved
  } catch {
    /* The editor also works without storage. */
  }
  return { name: 'Resume', source: classic }
}
