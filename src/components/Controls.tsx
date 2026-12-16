interface Props {
  playing: boolean
  onTogglePlay: () => void
  speed: number
  onSpeedChange: (value: number) => void
  onPrev: () => void
  onNext: () => void
  showDescription: boolean
  onToggleDescription: () => void
  disabled?: boolean
}

/** Κάτω ράβδος ελέγχου: prev/play-next, ταχύτητα, περιγραφή, fullscreen. */
export function Controls({
  playing, onTogglePlay, speed, onSpeedChange, onPrev, onNext,
  showDescription, onToggleDescription, disabled,
}: Props) {
  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void document.documentElement.requestFullscreen()
  }

  return (
    <div className="controls glass">
      <button className="icon-btn" onClick={onPrev} disabled={disabled} title="Προηγούμενη" aria-label="Προηγούμενη φωτογραφία">⏮</button>
      <button className="play-btn" onClick={onTogglePlay} disabled={disabled} title={playing ? 'Παύση' : 'Αναπαραγωγή'} aria-label={playing ? 'Παύση' : 'Αναπαραγωγή'}>
        {playing ? '⏸' : '▶'}
      </button>
      <button className="icon-btn" onClick={onNext} disabled={disabled} title="Επόμενη" aria-label="Επόμενη φωτογραφία">⏭</button>

      <label className="speed-control">
        <span>Ταχύτητα</span>
        <input
          type="range"
          min={2}
          max={60}
          step={1}
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          disabled={disabled}
        />
        <em>{speed}°/s</em>
      </label>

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