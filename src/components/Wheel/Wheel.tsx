import type { MutableRefObject, PointerEvent as ReactPointerEvent } from 'react'
import type { Slide } from '../../types'

interface Props {
  slides: Slide[]
  angle: number
  radius: number
  step: number
  frontIndex: number
  movedRef: MutableRefObject<number>
  onPointerDown: (e: ReactPointerEvent) => void
  onPointerMove: (e: ReactPointerEvent) => void
  onPointerUp: () => void
  onSelect: (index: number) => void
}

/**
 3D τροχός φωτογραφιών: κάθε φωτογραφία τοποθετείται πάνω στον κύλινδρο
 με rotateY(i·step) translateZ(radius). Ο κύλινδρος στρίβει με rotateY(angle).
 */
export function Wheel({ slides, angle, radius, step, movedRef, onPointerDown, onPointerMove, onPointerUp, onSelect }: Props) {
  return (
    <div
      className="wheel-scene"
      style={{ touchAction: 'pan-y' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div className="wheel" style={{ transform: `translateZ(-${radius}px) rotateY(${angle}deg)` }}>
        {slides.map((slide, i) => {
          const itemAngle = i * step
          const norm = ((((itemAngle + angle) % 360) + 540) % 360) - 180
          const dist = Math.abs(norm)
          const isFront = dist <= step / 2 + 0.01
          const opacity = Math.max(0.3, 1 - dist / 140)
          const blur = Math.min(4, (dist / step) * 1.6)
          return (
            <div
              key={`${slide.src}-${i}`}
              className={`wheel-item${isFront ? ' is-front' : ''}`}
              style={{
                transform: `rotateY(${itemAngle}deg) translateZ(${radius}px)`,
                opacity,
                filter: `blur(${blur.toFixed(2)}px) brightness(${isFront ? 1 : 0.75})`,
              }}
              onClick={() => {
                if (movedRef.current < 6) onSelect(i)
              }}
            >
              <img src={slide.src} alt={slide.title ?? `Φωτογραφία ${i + 1}`} draggable={false} />
            </div>
          )
        })}
      </div>
    </div>
  )
}