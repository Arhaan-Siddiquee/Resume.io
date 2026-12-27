# Resume.io

[Open the studio](https://resume-io-one.vercel.app/) · [Editor](https://resume-io-one.vercel.app/#/latex) · [Resume check](https://resume-io-one.vercel.app/#/enhance)

Choose a starter resume or import a single UTF-8 LaTeX source file up to 1 MB. Edit in CodeMirror and press Ctrl/⌘ + Enter to compile manually. The viewer and download use the same PDF bytes. An unsuccessful build keeps the last working preview and pauses PDF downloads until the source compiles.

## Where your data goes

The browser stores one draft in local storage under `rim:draft`. Export the .tex file before switching devices or clearing site data. Siglum runs TeX Live in a Web Worker and downloads the compiler, fonts and requested packages from packages.siglum.org. The first build needs internet access and can take a while. Custom local classes, images and multi-file projects need a separate TeX installation.

Resume check reads the current PDF, pasted text or a text-based PDF up to 10 MB and 30 pages using PDF.js. It checks common headings, contact details, impact and action verbs. Job comparison counts exact case-insensitive matches against up to 30 frequent terms after filtering common words. The result is a checklist. Each employer has its own screening process. Scanned images need OCR before import. Read-aloud uses the voices configured in your browser.

## Run locally

Use Node 22.13+ and npm from this directory.

```sh
npm ci
npm test
npm run lint
npm run dev
```

Build with `npm run build` and serve `dist/` at the root of an HTTPS origin. Vercel uses `rim/` as the project root. No API keys are required.

For a release check, compile each template, introduce a bad command, correct it, then export and upload the PDF to Resume check. Confirm the extracted name and terms reflect the edits. Repeat on a narrow screen using the Source and PDF preview tabs.
