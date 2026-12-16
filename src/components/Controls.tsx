import { useState } from 'react'
import { RANDOM_LABEL, TRANSITIONS, type TransitionSetting } from '../transitions'

interface Props {
  playing: boolean
  onTogglePlay: () => void
  seconds: number
  onSecondsChange: (value: number) => void
  transition: TransitionSetting
  onTransitionChange: (value: TransitionSetting) => void
  onPrev: () => void
  onNext: () => void
  showDescription: boolean
  onToggleDescription: () => void
  index: number
  total: number
  disabled?: boolean
}

/** Κάτω ράβδος ελέγχου: play/παύση, ταχύτητα, εφέ, prev/next, μετρητής, περιγραφή, πλήρης οθόνη. */
export function Controls({
  playing, onTogglePlay, seconds, onSecondsChange,
  transition, onTransitionChange,
  onPrev, onNext, showDescription, onToggleDescription, index, total, disabled,
}: Props) {
  const [effectsOpen, setEffectsOpen] = useState(false)
  const currentLabel =
    transition === 'random' ? `🎲 ${RANDOM_LABEL}` : (TRANSITIONS.find((t) => t.id === transition)?.label ?? 'Εφέ')

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void document.documentElement.requestFullscreen()
  }

  return (
    <div className="controls glass">
      <button className="icon-btn" onClick={onPrev} disabled={disabled} title="Προηγούμενη" aria-label="Προηγούμενη φωτογραφία">⏮</button>
      <button className="play-btn" onClick={onTogglePlay} disabled={disabled} title={playing ? 'Παύση' : 'Αυτόματη αναπαραγωγή'} aria-label={playing ? 'Παύση' : 'Αυτόματη αναπαραγωγή'}>
        {playing ? '⏸' : '▶'}
      </button>
      <button className="icon-btn" onClick={onNext} disabled={disabled} title="Επόμενη" aria-label="Επόμενη φωτογραφία">⏭</button>

      <span className="controls-counter">
        {total > 0 ? index + 1 : 0} / {total}
      </span>

      <span className="controls-divider" />

      <label className="speed-control">
        <span>Ταχύτητα</span>
        <input
          type="range"
          min={1}
          max={15}
          step={1}
          value={16 - seconds}
          onChange={(e) => onSecondsChange(16 - Number(e.target.value))}
          disabled={disabled}
        />
        <em>{seconds}δ/φωτο</em>
      </label>

      <div className="effects-dropdown">
        <button
          className="ghost-btn small"
          onClick={() => setEffectsOpen((v) => !v)}
          title="Εφέ μετάβασης από εικόνα σε εικόνα"
        >
          ✨ {currentLabel} ▾
        </button>
        {effectsOpen && (
          <>
            <div className="effects-backdrop" onClick={() => setEffectsOpen(false)} />
            <div className="effects-list">
              {TRANSITIONS.map((t) => (
                <button
                  key={t.id}
                  className={`effects-option${transition === t.id ? ' is-active' : ''}`}
                  onClick={() => {
                    onTransitionChange(t.id)
                    setEffectsOpen(false)
                  }}
                >
                  {t.label}
                </button>
              ))}
              <button
                className={`effects-option${transition === 'random' ? ' is-active' : ''}`}
                onClick={() => {
                  onTransitionChange('random')
                  setEffectsOpen(false)
                }}
              >
                🎲 {RANDOM_LABEL}
              </button>
            </div>
          </>
        )}
      </div>

      <button
        className={`ghost-btn small${showDescription ? ' is-active' : ''}`}
        onClick={onToggleDescription}
        title="Εμφάνιση περιγραφής"
      >
        📝
      </button>
      <button className="icon-btn" onClick={toggleFullscreen} title="Πλήρης οθόνη" aria-label="Πλήρης οθόνη">⛶</button>
    </div>
  )
}