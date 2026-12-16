import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

interface Options {
  count: number
  itemWidth?: number
  initialSpeed?: number
  direction?: 1 | -1
}

/**
 * Διαχειρίζεται την περιστροφή του τροχού:
 - αυτόματη αναπαραγωγή (rAF), ταχύτητα, κατεύθυνση
 - χειροκίνητη περιστροφή με drag & snap στην κοντινότερη φωτογραφία
 - next/prev/goTo με ease-out εκκίνηση
 */
export function useWheelRotation({ count, itemWidth = 170, initialSpeed = 10, direction = 1 }: Options) {
  const step = count > 1 ? 360 / count : 360
  const radius = useMemo(() => {
    if (count < 3) return itemWidth * 1.8
    const natural = (itemWidth / 2) / Math.tan(Math.PI / count) + itemWidth * 0.4
    // Περιορισμός ακτίνας: οι πίσω φωτογραφίες στοιβάζονται πίσω από την μπροστινή
    return Math.round(Math.min(natural, itemWidth * 1.2))
  }, [count, itemWidth])

  const [angle, setAngleState] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(initialSpeed)
  const [dragging, setDragging] = useState(false)

  const angleRef = useRef(0)
  const rafRef = useRef<number | null>(null)
  const tweenRef = useRef<number | null>(null)
  const movedRef = useRef(0)
  const dragRef = useRef<{ startX: number; startAngle: number } | null>(null)

  const setAngle = useCallback((value: number) => {
    angleRef.current = value
    setAngleState(value)
  }, [])

  const cancelTween = useCallback(() => {
    if (tweenRef.current !== null) {
      cancelAnimationFrame(tweenRef.current)
      tweenRef.current = null
    }
  }, [])

  // Αυτόματη περιστροφή
  useEffect(() => {
    if (!playing || dragging || count < 2) return
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      setAngle(angleRef.current + speed * direction * dt)
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [playing, dragging, speed, direction, count, setAngle])

  const animateTo = useCallback((target: number) => {
    cancelTween()
    const start = angleRef.current
    const delta = target - start
    const t0 = performance.now()
    const duration = 650
    const ease = (t: number) => 1 - Math.pow(1 - t, 3)
    const loop = (now: number) => {
      const t = Math.min(1, (now - t0) / duration)
      setAngle(start + delta * ease(t))
      tweenRef.current = t < 1 ? requestAnimationFrame(loop) : null
    }
    tweenRef.current = requestAnimationFrame(loop)
  }, [cancelTween, setAngle])

  const onPointerDown = useCallback((e: ReactPointerEvent) => {
    cancelTween()
    dragRef.current = { startX: e.clientX, startAngle: angleRef.current }
    movedRef.current = 0
    setDragging(true)
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }, [cancelTween])

  const onPointerMove = useCallback((e: ReactPointerEvent) => {
    const drag = dragRef.current
    if (!drag) return
    const dx = e.clientX - drag.startX
    movedRef.current = Math.max(movedRef.current, Math.abs(dx))
    setAngle(drag.startAngle + dx * 0.12)
  }, [setAngle])

  const onPointerUp = useCallback(() => {
    if (!dragRef.current) return
    dragRef.current = null
    setDragging(false)
    animateTo(Math.round(angleRef.current / step) * step)
  }, [animateTo, step])

  const next = useCallback(() => {
    animateTo(Math.round(angleRef.current / step) * step - step)
  }, [animateTo, step])

  const prev = useCallback(() => {
    animateTo(Math.round(angleRef.current / step) * step + step)
  }, [animateTo, step])

  const goTo = useCallback((index: number) => {
    if (count < 1) return
    const target = -index * step
    const k = Math.round((angleRef.current - target) / 360)
    animateTo(target + k * 360)
  }, [animateTo, count, step])

  const reset = useCallback(() => {
    cancelTween()
    setAngle(0)
  }, [cancelTween, setAngle])

  const frontIndex = count > 0 ? (((Math.round(-angle / step) % count) + count) % count) : 0

  return {
    angle, frontIndex, radius, step,
    playing, setPlaying, speed, setSpeed, dragging,
    movedRef, onPointerDown, onPointerMove, onPointerUp,
    next, prev, goTo, reset,
  }
}