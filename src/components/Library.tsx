import { useState } from 'react'
import type { ThemeMeta } from '../types'

interface Props {
  shows: ThemeMeta[]
  currentId?: string
  onOpen: (meta: ThemeMeta) => void
  onCreate: () => void
  onRename: (id: string, title: string) => void
  onDelete: (id: string) => void
}

/** Σελίδα βιβλιοθήκης: δημιουργία, μετονομασία, διαγραφή και άνοιγμα slideshows. */
export function Library({ shows, currentId, onOpen, onCreate, onRename, onDelete }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const emptyShows = shows.filter((s) => (s.slideCount ?? 0) === 0)

  return (
    <div className="library">
      <div className="library-head">
        <h2>Τα δικά μου Slideshows</h2>
        <div className="library-head-actions">
          {emptyShows.length > 0 && (
            <button
              className="ghost-btn small"
              title={`Διαγραφή ${emptyShows.length} κενών slideshow`}
              onClick={() => emptyShows.forEach((s) => onDelete(s.id))}
            >
              🧹 Καθαρισμός κενών ({emptyShows.length})
            </button>
          )}
          <button className="primary-btn" onClick={onCreate}>＋ Νέο slideshow</button>
        </div>
      </div>

      {shows.length === 0 ? (
        <p className="library-empty">Δεν έχετε slideshow ακόμη. Πατήστε «＋ Νέο slideshow».</p>
      ) : (
        <div className="library-grid">
          {shows.map((t) => (
            <div key={t.id} className={`library-card${t.id === currentId ? ' is-current' : ''}`}>
              <button className="library-card-open" onClick={() => onOpen(t)} title="Άνοιγμα slideshow">
                {t.cover ? <img src={t.cover} alt="" loading="lazy" /> : <span className="library-card-noimg">🎞</span>}
                <span className="library-card-title">{t.title}</span>
                <span className="library-card-meta">
                  {(t.slideCount ?? 0) === 0 ? 'κενό' : `${t.slideCount} εικόνες`}
                </span>
              </button>

              {editingId === t.id ? (
                <div className="library-card-rename">
                  <input
                    autoFocus
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && draft.trim()) {
                        onRename(t.id, draft.trim())
                        setEditingId(null)
                      }
                      if (e.key === 'Escape') setEditingId(null)
                    }}
                    placeholder="Νέο όνομα…"
                  />
                  <button
                    className="icon-btn small"
                    title="Αποθήκευση"
                    onClick={() => {
                      if (draft.trim()) {
                        onRename(t.id, draft.trim())
                        setEditingId(null)
                      }
                    }}
                  >
                    ✓
                  </button>
                  <button className="icon-btn small" title="Άκυρο" onClick={() => setEditingId(null)}>✕</button>
                </div>
              ) : confirmDelete === t.id ? (
                <div className="library-card-confirm">
                  <span>Διαγραφή οριστικά;</span>
                  <button className="ghost-btn small danger" onClick={() => { onDelete(t.id); setConfirmDelete(null) }}>
                    Ναι, διαγραφή
                  </button>
                  <button className="ghost-btn small" onClick={() => setConfirmDelete(null)}>Άκυρο</button>
                </div>
              ) : (
                <div className="library-card-actions">
                  <button className="icon-btn small" title="Μετονομασία" onClick={() => { setEditingId(t.id); setDraft(t.title) }}>
                    ✏️
                  </button>
                  <button className="icon-btn small danger" title="Διαγραφή" onClick={() => setConfirmDelete(t.id)}>
                    🗑
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}