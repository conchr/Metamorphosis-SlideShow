import { AnimatePresence, motion } from 'framer-motion'
import type { Slide } from '../types'

interface Props {
  slide?: Slide
  index: number
  total: number
  visible: boolean
}

/** Δεξί panel με την περιγραφή της τρέχουσας (εμπρόσθιας) φωτογραφίας. */
export function DescriptionPanel({ slide, index, total, visible }: Props) {
  return (
    <aside className="desc-panel glass">
      <div className="desc-head">
        <h2>Περιγραφή</h2>
        <span className="desc-badge">{total > 0 ? `${index + 1} / ${total}` : '0 / 0'}</span>
      </div>
      <AnimatePresence mode="wait">
        {visible && slide ? (
          <motion.div
            key={slide.src}
            className="desc-body"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.25 }}
          >
            {slide.title && <h3>{slide.title}</h3>}
            {slide.description ? (
              <div className="desc-rich" dangerouslySetInnerHTML={{ __html: slide.description }} />
            ) : (
              <p>Δεν υπάρχει περιγραφή για αυτή τη φωτογραφία.</p>
            )}
          </motion.div>
        ) : (
          <motion.p
            key="placeholder"
            className="desc-placeholder"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {visible
              ? 'Επιλέξτε ένα θέμα από το μενού για να ξεκινήσετε.'
              : 'Η περιγραφή είναι κρυφή. Ενεργοποιήστε την από τα controls.'}
          </motion.p>
        )}
      </AnimatePresence>
    </aside>
  )
}