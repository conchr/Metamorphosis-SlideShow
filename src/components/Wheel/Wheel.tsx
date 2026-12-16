import type { MutableRefObject, PointerEvent as ReactPointerEvent } from 'react'
import type { Slide } from '../../types'

interface Props {
  slides: Slide[]
  angle: number
  radius: number
  step: number
  frontIndex: number
  itemWidth: number
  movedRef: MutableRefObject<number>
  onPointerDown: (e: ReactPointerEvent) => void
  onPointerMove: (e: ReactPointerEvent) => void
  onPointerUp: () => void
  onSelect: (index: number) => void
}

/**
 3D τροχός φωτογραφιών: κάθε φωτογραφία τοποθετείται πάνω στον κύλινδρο
 με rotateY(i·step) translateZ(radius). Ο κύλινδρος στρίβει με rotateY(angle).
 Η εμπρόσθια φωτογραφία είναι μεγάλη και καθαρή, οι υπόλοιπες αχνές.
 */
export function Wheel({ slides, angle, radius, step, itemWidth, movedRef, onPointerDown, onPointerMove, onPointerUp, onSelect }: Props) {
  return (
    <div
      className="wheel-scene"
      style={{ touchAction: 'pan-y' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div
        className="wheel"
        style={{
          width: itemWidth,
          height: Math.round(itemWidth * 0.62),
          transform: `translateZ(-${radius}px) rotateY(${angle}deg)`,
        }}
      >
        {slides.map((slide, i) => {
          const itemAngle = i * step
          const norm = ((((itemAngle + angle) % 360) + 540) % 360) - 180
          const dist = Math.abs(norm)
          // Δεν αποδίδουμε φωτογραφίες έξω από το εμφανιζόμενο ημικύκλιο (για απόδοση)
          if (dist > 95) return null
          const isFront = dist <= step / 2 + 0.01
          const stepsAway = dist / step
          const opacity = Math.max(0.05, 1 - stepsAway * 0.45)
          const blur = Math.min(8, stepsAway * 2.2)
          return (
            <div
              key={`${slide.src}-${i}`}
              className={`wheel-item${isFront ? ' is-front' : ''}`}
              style={{
                transform: `rotateY(${itemAngle}deg) translateZ(${radius}px)`,
                opacity,
                filter: isFront ? 'none' : `blur(${blur.toFixed(2)}px) brightness(0.5) saturate(0.7)`,
                zIndex: isFront ? 10 : 1,
              }}
              onClick={() => {
                if (movedRef.current < 6) onSelect(i)
              }}
            >
              <img src={slide.src} alt={slide.title ?? `Φωτογραφία ${i + 1}`} draggable={false} loading="lazy" decoding="async" />
            </div>
          )
        })}
      </div>
    </div>
  )
}