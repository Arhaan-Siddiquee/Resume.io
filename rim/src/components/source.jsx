import { useEffect, useRef } from 'react'
import { EditorView, basicSetup } from 'codemirror'
import {
  StreamLanguage,
  HighlightStyle,
  syntaxHighlighting,
} from '@codemirror/language'
import { tags } from '@lezer/highlight'
import { stex } from '@codemirror/legacy-modes/mode/stex'

const colors = HighlightStyle.define([
  {
    tag: [
      tags.keyword,
      tags.tagName,
      tags.function(tags.variableName),
      tags.atom,
    ],
    color: '#a73017',
  },
  { tag: [tags.string, tags.bracket, tags.number], color: '#3257ac' },
  { tag: tags.comment, color: '#537962', fontStyle: 'italic' },
])

export default function Source({ source, onChange, editor }) {
  const host = useRef()
  const initial = useRef(source)
  useEffect(() => {
    const view = new EditorView({
      doc: initial.current,
      parent: host.current,
      extensions: [
        basicSetup,
        StreamLanguage.define(stex),
        syntaxHighlighting(colors),
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({
          'aria-label': 'LaTeX source',
          spellcheck: 'false',
        }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged)
            onChange((d) => ({ ...d, source: update.state.doc.toString() }))
        }),
      ],
    })
    editor.current = view
    return () => {
      view.destroy()
      editor.current = null
    }
  }, [editor, onChange])
  return <div className="code" ref={host} />
}
