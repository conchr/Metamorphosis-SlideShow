import { AnimatePresence, motion } from 'framer-motion'
import type { ThemeMeta } from '../types'

interface Props {
  open: boolean
  themes: ThemeMeta[]
  currentId?: string
  onSelect: (meta: ThemeMeta) => void
  onClose: () => void
}

/** Πλαϊνό μενού (sidebar) με τα θέματα που έχουν δημιουργηθεί. */
export function ThemesMenu({ open, themes, currentId, onSelect, onClose }: Props) {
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
              <h2>Θέματα Slideshow</h2>
              <button className="icon-btn" onClick={onClose} aria-label="Κλείσιμο">✕</button>
            </div>
            {themes.length === 0 ? (
              <p className="menu-empty">Δεν υπάρχουν θέματα ακόμη.<br />Δημιουργήστε ένα από την Επεξεργασία.</p>
            ) : (
              <ul className="menu-list">
                {themes.map((t) => (
                  <li key={t.id}>
                    <button
                      className={`menu-item${t.id === currentId ? ' is-active' : ''}`}
                      onClick={() => onSelect(t)}
                    >
                      {t.cover ? <img src={t.cover} alt="" /> : <span className="menu-thumb-placeholder">🎞</span>}
                      <span className="menu-item-title">{t.title}</span>
                      {t.id === currentId && <span className="menu-item-badge">▶</span>}
                    </button>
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