import { useEffect, useRef, useState } from 'react'

const FONTS = [
  'Segoe UI',
  'Georgia',
  'Arial',
  'Times New Roman',
  'Verdana',
  'Courier New',
  'Trebuchet MS',
  'Comic Sans MS',
  'Palatino Linotype',
]

const SIZES = [
  { label: 'Μικρό', value: '2' },
  { label: 'Κανονικό', value: '3' },
  { label: 'Μεγάλο', value: '5' },
]

interface Props {
  value?: string
  onSave: (html: string) => void
}

/** Rich text editor (contentEditable) με γραμματοσειρές/μέγεθος/έντονα-πλάγια-υπογραμμισμένα. */
export function RichTextEditor({ value, onSave }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [font, setFont] = useState('Segoe UI')

  // Συγχρονισμός εσωτερικού περιεχομένου όταν αλλάζει η εξωτερική τιμή (π.χ. μετά апanafortion)
  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== (value ?? '')) {
      ref.current.innerHTML = value ?? ''
    }
  }, [value])

  const exec = (cmd: string, arg?: string) => {
    ref.current?.focus()
    document.execCommand(cmd, false, arg)
  }

  const keepSelection = (e: React.MouseEvent | React.ChangeEvent) => {
    // Διατηρεί την επιλογή μέσα στον editor όταν πατάμε toolbar
    e.preventDefault()
  }

  return (
    <div className="rich-editor">
      <div className="rich-toolbar">
        <button type="button" className="rich-btn" title="Έντονα" onMouseDown={keepSelection} onClick={() => exec('bold')}>
          <b>B</b>
        </button>
        <button type="button" className="rich-btn" title="Πλάγια" onMouseDown={keepSelection} onClick={() => exec('italic')}>
          <i>I</i>
        </button>
        <button type="button" className="rich-btn" title="Υπογραμμισμένα" onMouseDown={keepSelection} onClick={() => exec('underline')}>
          <u>U</u>
        </button>
        <select
          className="rich-select"
          value={font}
          onChange={(e) => {
            setFont(e.target.value)
            exec('fontName', e.target.value)
          }}
          onMouseDown={keepSelection}
          title="Γραμματοσειρά"
        >
          {FONTS.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
        <select
          className="rich-select"
          defaultValue="3"
          onChange={(e) => exec('fontSize', e.target.value)}
          onMouseDown={keepSelection}
          title="Μέγεθος"
        >
          {SIZES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>
      <div
        ref={ref}
        className="rich-content"
        contentEditable
        suppressContentEditableWarning
        data-placeholder="Περιγραφή… (μορφοποίηση, γραμματοσειρές)"
        onBlur={() => onSave(ref.current?.innerHTML ?? '')}
      />
      <span className="rich-hint">Η περιγραφή αποθηκεύεται στο φεύγοντας από το πεδίο</span>
    </div>
  )
}