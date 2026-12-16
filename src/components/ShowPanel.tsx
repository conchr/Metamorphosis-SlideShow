import { useState } from 'react'
import type { Theme } from '../types'
import { RichTextEditor } from './RichTextEditor'

interface Props {
  theme: Theme
  onAddMedia: () => void
  onAddMusic: () => void
  onUpdateSlide: (index: number, patch: { title?: string; description?: string }) => void
  onRemoveSlide: (index: number) => void
  onRemoveMusic: (index: number) => void
  /** Επιλογή εικόνας για προβολή στα αριστερά όταν πατηθεί. */
  onSelectSlide?: (index: number) => void
}

/** Δεξί panel επεξεργασίας (desktop): slides με τίτλο/rich text περιγραφή + playlist μουσικής. */
export function ShowPanel({ theme, onAddMedia, onAddMusic, onUpdateSlide, onRemoveSlide, onRemoveMusic, onSelectSlide }: Props) {
  const [expanded, setExpanded] = useState<number | null>(null)
  const music = theme.music ?? []

  const toggleItem = (i: number) => {
    setExpanded(expanded === i ? null : i)
    onSelectSlide?.(i)
  }

  return (
    <aside className="show-panel glass">
      <div className="show-panel-head">
        <h2>Σύνταξη</h2>
        <span className="show-panel-count">{theme.slides.length} εικόνες</span>
      </div>

      <div className="show-panel-actions">
        <button className="primary-btn small" onClick={onAddMedia}>🖼 Προσθήκη εικόνων</button>
        <button className="ghost-btn small" onClick={onAddMusic}>🎵 Μουσική</button>
      </div>

      <div className="show-panel-list">
        {theme.slides.length === 0 && (
          <p className="show-panel-empty">Δεν έχετε εικόνες ακόμη.<br />Πατήστε «🖼 Προσθήκη εικόνων».</p>
        )}
        {theme.slides.map((s, i) => (
          <div key={`${s.src}-${i}`} className={`show-panel-item${expanded === i ? ' is-open' : ''}`}>
            <button className="show-panel-item-head" onClick={() => toggleItem(i)}>
              <img src={s.src} alt="" loading="lazy" />
              <span className="show-panel-item-info">
                <strong>{i + 1}. {s.title || `Εικόνα ${i + 1}`}</strong>
                {s.type === 'video' && <em>🎬 βίντεο</em>}
              </span>
              <span className="show-panel-item-toggle">{expanded === i ? '▾' : '▸'}</span>
            </button>
            {expanded === i && (
              <div className="show-panel-item-fields">
                <input
                  value={s.title ?? ''}
                  onChange={(e) => onUpdateSlide(i, { title: e.target.value })}
                  placeholder={`Τίτλος εικόνας ${i + 1}…`}
                />
                <RichTextEditor
                  value={s.description}
                  onSave={(html) => onUpdateSlide(i, { description: html })}
                />
                <button className="ghost-btn small danger" onClick={() => onRemoveSlide(i)}>
                  🗑 Διαγραφή εικόνας
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="show-panel-music">
        <div className="show-panel-music-head">
          <h3>🎵 Playlist ({music.length})</h3>
        </div>
        {music.length === 0 && <p className="show-panel-empty small">Χωρίς μουσική — πατήστε «🎵 Μουσική».</p>}
        {music.map((m, i) => (
          <div key={`${m}-${i}`} className="show-panel-music-item">
            <span className="show-panel-music-name" title={m}>{`🎧 ${i + 1}. ${decodeURIComponent(m.split('/').pop() ?? '')}`}</span>
            <button className="icon-btn small danger" onClick={() => onRemoveMusic(i)} title="Αφαίρεση">✕</button>
          </div>
        ))}
      </div>
    </aside>
  )
}