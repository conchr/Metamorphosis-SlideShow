import { useRef, useState, type DragEvent } from 'react'
import JSZip from 'jszip'
import type { Theme } from '../../types'

interface Draft {
  id: string
  file: File
  url: string
  title: string
  description: string
}

interface Props {
  open: boolean
  onClose: () => void
  onPreview: (theme: Theme) => void
}

/**
 Editor θεμάτων: προσθήκη φωτογραφιών (drag & drop), τίτλοι/περιγραφές,
 διάταξη, preview στον τροχό και εξαγωγή zip (theme.json + φωτογραφίες)
 για τοποθέτηση στον φάκελο public/themes.
 */
export function Editor({ open, onClose, onPreview }: Props) {
  const [title, setTitle] = useState('Νέο Θέμα')
  const [slides, setSlides] = useState<Draft[]>([])
  const [dragOver, setDragOver] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  if (!open) return null

  const addFiles = (files: FileList | null) => {
    if (!files) return
    const next: Draft[] = Array.from(files)
      .filter((f) => f.type.startsWith('image/'))
      .map((f) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file: f,
        url: URL.createObjectURL(f),
        title: '',
        description: '',
      }))
    setSlides((prev) => [...prev, ...next])
  }

  const update = (id: string, patch: Partial<Draft>) =>
    setSlides((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)))

  const move = (i: number, dir: -1 | 1) =>
    setSlides((prev) => {
      const j = i + dir
      if (j < 0 || j >= prev.length) return prev
      const arr = [...prev]
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
      return arr
    })

  const remove = (id: string) =>
    setSlides((prev) => {
      const s = prev.find((x) => x.id === id)
      if (s) URL.revokeObjectURL(s.url)
      return prev.filter((x) => x.id !== id)
    })

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    addFiles(e.dataTransfer.files)
  }

  const slug = title.trim().toLowerCase().replace(/[^a-z0-9α-ωA-Z0-9-]+/g, '-').replace(/^-+|-+$/g, '') || 'neo-thema'

  /** Θέμα για προεπισκόπηση: τα src είναι blob URLs (φορτώνονται αμέσως). */
  const buildPreviewTheme = (): Theme => ({
    id: slug,
    title: title.trim() || 'Νέο Θέμα',
    cover: slides[0]?.url,
    slides: slides.map((s) => ({ src: s.url, title: s.title || undefined, description: s.description || undefined })),
    settings: {},
  })

  /** Θέμα για εξαγωγή zip: τα src είναι ονόματα αρχείων (σχετικά μέσα στο theme). */
  const buildTheme = (): Theme => ({
    id: slug,
    title: title.trim() || 'Νέο Θέμα',
    cover: slides[0]?.file.name,
    slides: slides.map((s) => ({ src: s.file.name, title: s.title || undefined, description: s.description || undefined })),
    settings: {},
  })

  const exportZip = async () => {
    if (slides.length === 0) return
    const zip = new JSZip()
    for (const s of slides) zip.file(s.file.name, s.file)
    zip.file('theme.json', JSON.stringify(buildTheme(), null, 2))
    const blob = await zip.generateAsync({ type: 'blob' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${slug}.zip`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="editor-overlay" onClick={onClose}>
      <div className="editor-modal glass" onClick={(e) => e.stopPropagation()}>
        <div className="editor-head">
          <h2>Επεξεργασία Θέματος</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Κλείσιμο">✕</button>
        </div>

        <label className="editor-field">
          <span>Όνομα θέματος</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="π.χ. Διακοπές 2026" />
        </label>

        <div
          className={`dropzone${dragOver ? ' is-over' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => fileRef.current?.click()}
        >
          📷 Σύρετε φωτογραφίες εδώ ή πατήστε για επιλογή
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => { addFiles(e.target.files); e.target.value = '' }}
          />
        </div>

        <div className="editor-list">
          {slides.map((s, i) => (
            <div key={s.id} className="editor-item">
              <img src={s.url} alt="" />
              <div className="editor-item-fields">
                <input
                  value={s.title}
                  onChange={(e) => update(s.id, { title: e.target.value })}
                  placeholder={`Τίτλος ${i + 1}`}
                />
                <textarea
                  value={s.description}
                  onChange={(e) => update(s.id, { description: e.target.value })}
                  placeholder="Περιγραφή…"
                  rows={2}
                />
              </div>
              <div className="editor-item-actions">
                <button className="icon-btn small" onClick={() => move(i, -1)} title="Πάνω">↑</button>
                <button className="icon-btn small" onClick={() => move(i, 1)} title="Κάτω">↓</button>
                <button className="icon-btn small danger" onClick={() => remove(s.id)} title="Αφαίρεση">✕</button>
              </div>
            </div>
          ))}
          {slides.length === 0 && <p className="editor-empty">Δεν έχετε προσθέσει φωτογραφίες ακόμη.</p>}
        </div>

        <div className="editor-foot">
          <span className="editor-hint">
            Το zip περιέχει theme.json + φωτογραφίες. Αποσυμπιέστε το στον φάκελο <code>public/themes/</code> του project.
          </span>
          <div className="editor-actions">
            <button
              className="ghost-btn"
              disabled={slides.length === 0}
              onClick={() => onPreview(buildPreviewTheme())}
            >
              ▶ Προεπισκόπηση
            </button>
            <button
              className="primary-btn"
              disabled={slides.length === 0}
              onClick={exportZip}
            >
              ⬇ Εξαγωγή Zip
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}