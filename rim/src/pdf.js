import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
GlobalWorkerOptions.workerSrc = workerUrl

export function openPdf(bytes) {
  return getDocument({
    data: bytes.slice(),
    useSystemFonts: true,
    enableXfa: false,
  })
}

export async function extractText(bytes) {
  const task = openPdf(bytes)
  try {
    const doc = await task.promise
    if (doc.numPages > 30)
      throw Error('Choose a resume with 30 pages or fewer.')
    const pages = []
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i)
      const { items } = await page.getTextContent()
      pages.push(
        items
          .map((item) => (item.str || '') + (item.hasEOL ? '\n' : ''))
          .join(''),
      )
    }
    const text = pages.join('\n').normalize('NFKC').trim()
    if (!text)
      throw Error(
        'No readable text. Try a text-based PDF or paste the resume text.',
      )
    return text
  } finally {
    await task.destroy()
  }
}
