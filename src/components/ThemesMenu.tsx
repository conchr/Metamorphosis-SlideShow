import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import type { ThemeMeta } from '../types'

interface Props {
  open: boolean
  themes: ThemeMeta[]
  currentId?: string
  onSelect: (meta: ThemeMeta) => void
  onClose: () => void
  /** Διαθέσιμο μόνο σε desktop: επιτρέπει μετονομασία με τίτλο. */
  onRename?: (id: string, title: string) => void
  /** Αν οριστεί, ανοίγει αυτόματα το πεδίο επεξεργασίας για αυτό το id. */
  renameId?: string | null
  onRenameDone?: () => void
  /** Διαθέσιμο μόνο σε desktop: επιτρέπει επιλογή πολλών slideshow για σύνθεμα. */
  onMerge?: (ids: string[]) => void
}

/** Πλαϊνό μενού (sidebar) με τα θέματα/slideshows που έχουν δημιουργηθεί. */
export function ThemesMenu({ open, themes, currentId, onSelect, onClose, onRename, renameId, onRenameDone, onMerge }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [mergeMode, setMergeMode] = useState(false)
  const [selected, setSelected] = useState<string[]>([])

  // Άνοιγμα επεξεργασίας όταν το ζητά η εφαρμογή (π.χ. μετά τη δημιουργία)
  useEffect(() => {
    if (renameId) {
      setEditingId(renameId)
      setDraft(themes.find((t) => t.id === renameId)?.title ?? '')
    }
  }, [renameId, themes])

  const confirmRename = () => {
    if (editingId && draft.trim() && onRename) onRename(editingId, draft.trim())
    setEditingId(null)
    setDraft('')
    onRenameDone?.()
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="menu-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="menu-panel glass"
            initial={{ x: -340 }}
            animate={{ x: 0 }}
            exit={{ x: -340 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          >
            <div className="menu-head">
              <h2>Slideshows</h2>
              <div className="menu-head-actions">
                {onMerge && themes.length >= 2 && (
                  <button
                    className={`icon-btn small${mergeMode ? ' is-active' : ''}`}
                    title={mergeMode ? 'Τέλος επιλογής σύνθεματος' : 'Επιλογή πολλών slideshow για σύνθεμα'}
                    onClick={() => {
                      setMergeMode((v) => !v)
                      setSelected([])
                    }}
                  >
                    🔀
                  </button>
                )}
                <button className="icon-btn" onClick={onClose} aria-label="Κλείσιμο">✕</button>
              </div>
            </div>
            {themes.length === 0 ? (
              <p className="menu-empty">Δεν υπάρχουν slideshows ακόμη.<br />Πατήστε «📁 Νέο slideshow» για να ξεκινήσετε.</p>
            ) : (
              <ul className="menu-list">
                {themes.map((t) => (
                  <li key={t.id}>
                    {editingId === t.id && onRename ? (
                      <div className="menu-rename">
                        <input
                          autoFocus
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') confirmRename()
                            if (e.key === 'Escape') { setEditingId(null); onRenameDone?.() }
                          }}
                          placeholder="Όνομα slideshow…"
                        />
                        <button className="icon-btn small" onClick={confirmRename} title="Αποθήκευση">✓</button>
                        <button className="icon-btn small" onClick={() => { setEditingId(null); onRenameDone?.() }} title="Άκυρο">✕</button>
                      </div>
                    ) : (
                      <button
                        className={`menu-item${t.id === currentId ? ' is-active' : ''}${mergeMode && selected.includes(t.id) ? ' is-selected' : ''}`}
                        onClick={() => {
                          if (mergeMode && onMerge) {
                            setSelected((prev) =>
                              prev.includes(t.id) ? prev.filter((x) => x !== t.id) : [...prev, t.id],
                            )
                            return
                          }
                          onSelect(t)
                        }}
                      >
                        {mergeMode ? (
                          <span className="menu-check">{selected.includes(t.id) ? '☑' : '☐'}</span>
                        ) : t.cover ? (
                          <img src={t.cover} alt="" />
                        ) : (
                          <span className="menu-thumb-placeholder">🎞</span>
                        )}
                        <span className="menu-item-title">{t.title}</span>
                        {t.id === currentId && <span className="menu-item-badge">▶</span>}
                        {onRename && !mergeMode && (
                          <span
                            className="menu-rename-btn"
                            title="Μετονομασία"
                            onClick={(e) => {
                              e.stopPropagation()
                              setEditingId(t.id)
                              setDraft(t.title)
                            }}
                          >
                            ✏️
                          </span>
                        )}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {mergeMode && onMerge && (
              <div className="menu-merge-bar">
                <button
                  className="primary-btn"
                  disabled={selected.length < 2}
                  onClick={() => {
                    onMerge(selected)
                    setMergeMode(false)
                    setSelected([])
                  }}
                >
                  🔀 Δημιουργία σύνθεματος ({selected.length})
                </button>
                {selected.length < 2 && <span className="menu-merge-hint">Επιλέξτε τουλάχιστον 2 slideshow</span>}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}