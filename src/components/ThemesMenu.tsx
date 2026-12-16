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
}

/** Πλαϊνό μενού (sidebar) με τα θέματα/slideshows που έχουν δημιουργηθεί. */
export function ThemesMenu({ open, themes, currentId, onSelect, onClose, onRename, renameId, onRenameDone }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')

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
              <button className="icon-btn" onClick={onClose} aria-label="Κλείσιμο">✕</button>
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
                        className={`menu-item${t.id === currentId ? ' is-active' : ''}`}
                        onClick={() => onSelect(t)}
                      >
                        {t.cover ? <img src={t.cover} alt="" /> : <span className="menu-thumb-placeholder">🎞</span>}
                        <span className="menu-item-title">{t.title}</span>
                        {t.id === currentId && <span className="menu-item-badge">▶</span>}
                        {onRename && (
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
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}