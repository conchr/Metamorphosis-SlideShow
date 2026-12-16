/** Επιλογές εφέ μετάβασης από εικόνα σε εικόνα. */
export type TransitionId =
  | 'fade'
  | 'slide'
  | 'zoomIn'
  | 'zoomOut'
  | 'flip'
  | 'spin'
  | 'blur'
  | 'rise'

export type TransitionSetting = TransitionId | 'random'

export const TRANSITIONS: { id: TransitionId; label: string }[] = [
  { id: 'fade', label: 'Εξάφνηση' },
  { id: 'slide', label: 'Ολίσθηση' },
  { id: 'zoomIn', label: 'Ζουμ μέσα' },
  { id: 'zoomOut', label: 'Ζουμ έξω' },
  { id: 'flip', label: 'Περουέτα' },
  { id: 'spin', label: 'Στροβιλισμός' },
  { id: 'blur', label: 'Θόλωμα' },
  { id: 'rise', label: 'Ανόρθωση' },
]

export const RANDOM_LABEL = 'Τυχαίο'

export function pickRandom(): TransitionId {
  return TRANSITIONS[Math.floor(Math.random() * TRANSITIONS.length)].id
}

/** Framer-motion variants για ένα συγκεκριμένο εφέ και κατεύθυνση (1 = επόμενη, -1 = προηγούμενη). */
export function getTransitionVariants(transition: TransitionId, direction: number) {
  const t = { duration: 0.38, ease: [0.25, 0.1, 0.25, 1] as const }

  switch (transition) {
    case 'fade':
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: t },
        exit: { opacity: 0, transition: { duration: 0.25 } },
      }
    case 'slide':
      return {
        initial: { x: direction * 130, opacity: 0, scale: 0.985 },
        animate: { x: 0, opacity: 1, scale: 1, transition: t },
        exit: { x: -direction * 130, opacity: 0, scale: 0.985, transition: { duration: 0.3 } },
      }
    case 'zoomIn':
      return {
        initial: { scale: 1.2, opacity: 0 },
        animate: { scale: 1, opacity: 1, transition: t },
        exit: { scale: 0.9, opacity: 0, transition: { duration: 0.3 } },
      }
    case 'zoomOut':
      return {
        initial: { scale: 0.75, opacity: 0 },
        animate: { scale: 1, opacity: 1, transition: t },
        exit: { scale: 1.18, opacity: 0, transition: { duration: 0.3 } },
      }
    case 'flip':
      return {
        initial: { rotateY: direction * 90, opacity: 0, transformPerspective: 1200 },
        animate: { rotateY: 0, opacity: 1, transition: t },
        exit: { rotateY: -direction * 90, opacity: 0, transition: { duration: 0.3 } },
      }
    case 'spin':
      return {
        initial: { rotate: direction * 120, scale: 0.5, opacity: 0 },
        animate: { rotate: 0, scale: 1, opacity: 1, transition: t },
        exit: { rotate: -direction * 120, scale: 0.5, opacity: 0, transition: { duration: 0.3 } },
      }
    case 'blur':
      return {
        initial: { opacity: 0, filter: 'blur(16px)' },
        animate: { opacity: 1, filter: 'blur(0px)', transition: t },
        exit: { opacity: 0, filter: 'blur(16px)', transition: { duration: 0.3 } },
      }
    case 'rise':
      return {
        initial: { y: 90, opacity: 0 },
        animate: { y: 0, opacity: 1, transition: t },
        exit: { y: -90, opacity: 0, transition: { duration: 0.3 } },
      }
  }
}