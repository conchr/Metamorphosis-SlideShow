import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { Slide } from '../types'
import { pickRandom, type TransitionSetting, getTransitionVariants } from '../transitions'

interface Props {
  slide?: Slide
  index: number
  transition: TransitionSetting
  onNext: () => void
  onPrev: () => void
  /** Αν οριστεί, η κενή κατάσταση δείχνει μεγάλο κουμπί εισαγωγής εικόνων. */
  onAddMedia?: () => void
  /** Αν οριστεί, η κενή κατάσταση δείχνει κουμπί δημιουργίας new slideshow. */
  onCreateShow?: () => void
}

const SWIPE_THRESHOLD = 70

/**
 * Σκηνή προβολής: εμφανίζεται ΜΟΝΟ η μπροστινή φωτογραφία — καθαρή,
 * μεγαλύτερη, χωρίς σκιές ή γειτονικές εικόνες.
 * - Κλικ (χωρίς σύρσιμο) → αυστηρά επόμενη
 * - Σύρσιμο αριστερά → επόμενη, δεξιά → προηγούμενη
 * - Το εφέ μετάβασης επιλέγεται από τη ράβδο ελέγχου (ή τυχαίο)
 */
export function PhotoStage({ slide, index, transition, onNext, onPrev, onAddMedia, onCreateShow }: Props) {
  const [dragX, setDragX] = useState(0)
  const [direction, setDirection] = useState(1)
  const dragRef = useRef<{ startX: number; dx: number; moved: number } | null>(null)

  // Καθορισμός εφέ για την τρέχουσα μετάβαση (σταθερό σε κάθε αλλαγή δείκτη)
  const currentTransition = useMemo(
    () => (transition === 'random' ? pickRandom() : transition),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [transition, index],
  )
  const variants = getTransitionVariants(currentTransition, direction)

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
      <AnimatePresence initial={false} mode="popLayout">
        {slide ? (
          <motion.div
            key={index}
            className="stage-photo-wrap"
            initial={variants.initial}
            animate={variants.animate}
            exit={variants.exit}
          >
            {slide.type === 'video' ? (
              <video
                src={slide.src}
                autoPlay
                playsInline
                controls={false}
                onEnded={onNext}
                onError={onNext}
                style={{ transform: `translateX(${dragX * 0.35}px)` }}
              />
            ) : (
              <img
                src={slide.src}
                alt={slide.title ?? `Φωτογραφία ${index + 1}`}
                draggable={false}
                loading="lazy"
                decoding="async"
                style={{ transform: `translateX(${dragX * 0.35}px)` }}
              />
            )}
          </motion.div>
        ) : (
          <div className="stage-empty">
            <p style={{ fontSize: 40 }}>🖼</p>
            {onCreateShow ? (
              <>
                <p>Δεν έχετε slideshow ακόμη.</p>
                <button className="primary-btn" style={{ fontSize: 16, padding: '12px 24px' }} onClick={onCreateShow}>
                  ＋ Δημιουργία new slideshow
                </button>
                <p className="stage-empty-hint">
                  Μετά πατήστε «🖼 Προσθήκη εικόνων» στο δεξί panel για εισαγωγή φωτογραφιών.
                </p>
              </>
            ) : onAddMedia ? (
              <>
                <p>Αυτό το slideshow είναι άδειο.</p>
                <button className="primary-btn" style={{ fontSize: 16, padding: '12px 24px' }} onClick={onAddMedia}>
                  ＋ Προσθήκη εικόνων / βίντεο
                </button>
              </>
            ) : (
              <p>Δεν υπάρχει slideshow αυτή τη στιγμή.</p>
            )}
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}