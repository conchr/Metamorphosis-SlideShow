import { AnimatePresence, motion } from 'framer-motion'
import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { Slide } from '../types'

interface Props {
  slide?: Slide
  index: number
  onNext: () => void
  onPrev: () => void
}

const SWIPE_THRESHOLD = 70

/**
 * Σκηνή προβολής: εμφανίζεται ΜΟΝΟ η μπροστινή φωτογραφία — καθαρή,
 * μεγαλύτερη, χωρίς σκιές ή γειτονικές εικόνες.
 * - Κλικ (χωρίς σύρσιμο) → αυστηρά επόμενη
 * - Σύρσιμο αριστερά → επόμενη, δεξιά → προηγούμενη
 */
export function PhotoStage({ slide, index, onNext, onPrev }: Props) {
  const [dragX, setDragX] = useState(0)
  const [direction, setDirection] = useState(1)
  const dragRef = useRef<{ startX: number; dx: number; moved: number } | null>(null)

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragRef.current = { startX: e.clientX, dx: 0, moved: 0 }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current
    if (!d) return
    const dx = e.clientX - d.startX
    d.dx = dx
    d.moved = Math.max(d.moved, Math.abs(dx))
    setDragX(dx)
  }

  const onPointerUp = () => {
    const d = dragRef.current
    dragRef.current = null
    setDragX(0)
    if (!d) return
    // Κλικ χωρίς μετακίνηση → επόμενη φωτογραφία
    if (d.moved < 6) {
      setDirection(1)
      onNext()
      return
    }
    if (d.dx <= -SWIPE_THRESHOLD) {
      setDirection(1)
      onNext()
    } else if (d.dx >= SWIPE_THRESHOLD) {
      setDirection(-1)
      onPrev()
    }
  }

  return (
    <div
      className="stage-scene"
      style={{ touchAction: 'pan-y' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        {slide ? (
          <motion.div
            key={index}
            className="stage-photo-wrap"
            custom={direction}
            initial={{ x: direction * 130, opacity: 0, scale: 0.985 }}
            animate={{ x: 0, opacity: 1, scale: 1 }}
            exit={{ x: -direction * 130, opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.32, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <img
              src={slide.src}
              alt={slide.title ?? `Φωτογραφία ${index + 1}`}
              draggable={false}
              loading="lazy"
              decoding="async"
              style={{ transform: `translateX(${dragX * 0.35}px)` }}
            />
          </motion.div>
        ) : (
          <div className="stage-empty">
            <p>Επιλέξτε ένα θέμα από το μενού για να ξεκινήσετε.</p>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}