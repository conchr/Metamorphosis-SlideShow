import { useCallback, useEffect, useState } from 'react'
import { TopBar } from './components/TopBar'
import { ThemesMenu } from './components/ThemesMenu'
import { DescriptionPanel } from './components/DescriptionPanel'
import { Controls } from './components/Controls'
import { Wheel } from './components/Wheel/Wheel'
import { Editor } from './components/Editor/Editor'
import { useWheelRotation } from './hooks/useWheelRotation'
import { loadTheme, loadThemeIndex } from './theme-loader'
import type { Theme, ThemeMeta } from './types'

/** Πλάτος εμπρόσθιας φωτογραφίας ως ποσοστό της οθόνης. */
const computeItemWidth = () => Math.min(Math.round(window.innerWidth * 0.62), 980)

export default function App() {
  const [themeList, setThemeList] = useState<ThemeMeta[]>([])
  const [theme, setTheme] = useState<Theme | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [editorOpen, setEditorOpen] = useState(false)
  const [showDescription, setShowDescription] = useState(true)
  const [itemWidth, setItemWidth] = useState(computeItemWidth)

  // Ανάπροσδιορισμός μεγέθους τροχού σε αλλαγή μεγέθους παραθύρου
  useEffect(() => {
    const onResize = () => setItemWidth(computeItemWidth())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const wheel = useWheelRotation({ count: theme?.slides.length ?? 0, itemWidth, initialSpeed: 10 })
  const { reset, setSpeed } = wheel

  // Φόρτωση καταλόγου θεμάτων + αυτόματο άνοιγμα του πρώτου
  const openTheme = useCallback(async (meta: ThemeMeta) => {
    try {
      const t = await loadTheme(meta)
      setTheme(t)
      setMenuOpen(false)
    } catch (err) {
      console.error(err)
    }
  }, [])

  useEffect(() => {
    loadThemeIndex()
      .then((list) => {
        setThemeList(list)
        if (list.length > 0) void openTheme(list[0])
      })
      .catch((err) => console.error(err))
  }, [openTheme])

  // Επαναφορά τροχού όταν αλλάζει θέμα
  useEffect(() => {
    if (!theme) return
    reset()
    if (theme.settings?.speed) setSpeed(theme.settings.speed)
  }, [theme, reset, setSpeed])

  // Πληκτρολόγο: ←/→ πλοήγηση, SPACE παύση/συνέχεια
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'ArrowRight') wheel.next()
      else if (e.key === 'ArrowLeft') wheel.prev()
      else if (e.key === ' ') { e.preventDefault(); wheel.setPlaying((p) => !p) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [wheel])

  const slides = theme?.slides ?? []
  const frontSlide = slides[wheel.frontIndex]

  return (
    <div className="app-shell">
      <TopBar onToggleMenu={() => setMenuOpen((v) => !v)} onOpenEditor={() => setEditorOpen(true)} themeTitle={theme?.title} />

      <div className="app-main">
        <main className="stage">
          {theme ? (
            <Wheel
              slides={slides}
              angle={wheel.angle}
              radius={wheel.radius}
              step={wheel.step}
              frontIndex={wheel.frontIndex}
              itemWidth={itemWidth}
              movedRef={wheel.movedRef}
              onPointerDown={wheel.onPointerDown}
              onPointerMove={wheel.onPointerMove}
              onPointerUp={wheel.onPointerUp}
              onSelect={wheel.goTo}
            />
          ) : (
            <div className="stage-empty">
              <p>Φόρτωση θεμάτων…</p>
              <button className="primary-btn" onClick={() => setEditorOpen(true)}>
                Δημιουργήστε το πρώτο σας θέμα
              </button>
            </div>
          )}

          <Controls
            playing={wheel.playing}
            onTogglePlay={() => wheel.setPlaying((p) => !p)}
            speed={wheel.speed}
            onSpeedChange={wheel.setSpeed}
            onPrev={wheel.prev}
            onNext={wheel.next}
            showDescription={showDescription}
            onToggleDescription={() => setShowDescription((v) => !v)}
            disabled={slides.length === 0}
          />
        </main>

        <DescriptionPanel slide={frontSlide} index={wheel.frontIndex} total={slides.length} visible={showDescription} />
      </div>

      <ThemesMenu
        open={menuOpen}
        themes={themeList}
        currentId={theme?.id}
        onSelect={(m) => void openTheme(m)}
        onClose={() => setMenuOpen(false)}
      />

      <Editor
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        onPreview={(t) => {
          setTheme(t)
          setEditorOpen(false)
        }}
      />
    </div>
  )
}