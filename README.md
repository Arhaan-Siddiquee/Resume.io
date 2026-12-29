# Resume.io

A small LaTeX resume studio that runs in your browser.

Pick a layout, edit the source, compile it, and check the PDF. No account or API key needed.

**[Open Resume.io](https://resume-io-one.vercel.app/)**

## What it does

- Start with one of four layouts: Classic, Modern, Academic, or Minimal.
- Edit the actual LaTeX source in the browser.
- Compile and preview a PDF without setting up a local TeX installation.
- Import a single `.tex` or `.txt` file, or export the source and PDF.
- Run a basic resume check and compare the text with a job description.

## The usual flow

1. Choose a template or start with a blank document.
2. Edit the LaTeX source. The PDF preview updates as you work.
3. Download the `.pdf` or keep the `.tex` file for later.
4. Open **Resume check** to review an existing PDF or paste resume text. Add a job description to see which frequent terms are present or missing.

Press **Ctrl/⌘ + Enter** to compile manually.

## Resume check

The checker looks for common resume elements such as contact details, experience or project headings, education, skills, measurable impact, and action verbs. With a job description, it compares up to 30 frequent terms.

It's a checklist, not an ATS score or a prediction of how an employer will screen an application. Add missing skills only when they honestly reflect your experience.

It can read text-based PDFs up to 10 MB and 30 pages. Scanned PDFs need OCR first.

## A couple of things to know

- Your current draft is saved in this browser's local storage. It doesn't sync between devices. Export the `.tex` file if you want a separate copy.
- LaTeX compilation runs in a Web Worker. The first build downloads the compiler runtime, fonts, and requested packages from [packages.siglum.org](https://packages.siglum.org/), so it needs an internet connection and may take a little while.
- Import accepts one UTF-8 `.tex` or `.txt` file up to 1 MB. Multi-file LaTeX projects, local images, and custom classes need a separate TeX setup.
- If a build fails, the last working preview is kept. Fix the source and compile again before downloading the PDF.

## Run it locally

You'll need **Node.js 22.13 or later** and npm.

```sh
git clone https://github.com/Arhaan-Siddiquee/Resume.io.git
cd Resume.io/rim
npm ci
npm run dev
```

To check the project or create a production build:

```sh
npm test
npm run lint
npm run build
```

The production files are written to `dist/`. For Vercel, use `rim/` as the project root and serve the app from the root of the deployed domain.

## Built with

React, Vite, CodeMirror, the Siglum LaTeX engine, and PDF.js.

---

Made to keep resume editing a little less tedious.
