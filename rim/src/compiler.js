import { SiglumCompiler, resolveRuntime } from '@siglum/engine'
import workerUrl from '@siglum/engine/worker?url'

let engine, progress
let queue = Promise.resolve()
async function run(source, report) {
  progress = report
  let timer
  let expired = false
  async function build() {
    if (!engine) {
      report(
        'Loading TeX Live. The first build downloads the compiler and fonts…',
      )
      const runtime = await resolveRuntime()
      if (expired) return
      engine = new SiglumCompiler({
        ...runtime,
        workerUrl,
        enableDocCache: false,
        eagerBundles: { pdflatex: ['cm-super'] },
        onProgress: (_, detail) => {
          if (typeof detail === 'string') progress(detail)
        },
      })
      await engine.init()
    }
    if (expired) return
    report('Typesetting…')
    return engine.compile(source)
  }
  try {
    return await Promise.race([
      build(),
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          expired = true
          reject(
            Error(
              'Compilation timed out. Check for loops in your source and try again.',
            ),
          )
        }, 120000)
      }),
    ])
  } catch (err) {
    engine?.terminate()
    engine = null
    throw err
  } finally {
    clearTimeout(timer)
  }
}

export function compile(source, report, stale) {
  const result = queue.then(() => (stale() ? null : run(source, report)))
  queue = result.catch(() => {})
  return result
}
