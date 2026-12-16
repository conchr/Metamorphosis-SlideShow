import { useCallback, useEffect, useState } from 'react'
import { TopBar } from './components/TopBar'
import { ThemesMenu } from './components/ThemesMenu'
import { DescriptionPanel } from './components/DescriptionPanel'
import { Controls } from './components/Controls'
import { PhotoStage } from './components/PhotoStage'
import { Editor } from './components/Editor/Editor'
import { loadTheme, loadThemeIndex } from './theme-loader'
import type { Theme, ThemeMeta } from './types'
import type { TransitionSetting } from './transitions'

const TRANSITION_STORAGE_KEY = 'metamorphosis-transition'

export default function App() {
  const [themeList, setThemeList] = useState<ThemeMeta[]>([])
  const [theme, setTheme] = useState<Theme | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [editorOpen, setEditorOpen] = useState(false)
  const [showDescription, setShowDescription] = useState(true)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [seconds, setSeconds] = useState(4)
  const [transition, setTransition] = useState<TransitionSetting>(() => {
    const saved = localStorage.getItem(TRANSITION_STORAGE_KEY)
    return (saved as TransitionSetting) || 'slide'
  })

  // Αποθήκευση επιλογής εφέ
  useEffect(() => {
    localStorage.setItem(TRANSITION_STORAGE_KEY, transition)
  }, [transition])

  const openTheme = useCallback(async (meta: ThemeMeta) => {
    try {
      const t = await loadTheme(meta)
      setTheme(t)
      setIndex(0)
      setMenuOpen(false)
    } catch (err) {
      console.error(err)
    }
  }, [])

  // Φόρτωση καταλόγου θεμάτων + αυτόματο άνοιγμα του πρώτου
  useEffect(() => {
    loadThemeIndex()
      .then((list) => {
        setThemeList(list)
        if (list.length > 0) void openTheme(list[0])
      })
      .catch((err) => console.error(err))
  }, [openTheme])

  // Πλοήγηση αυστηρά μία-μία (με επαναφορά στην αρχή/τέλος της συλλογής)
  const total = theme?.slides.length ?? 0

  const next = useCallback(() => {
    setIndex((i) => (total > 0 ? (i + 1) % total : 0))
  }, [total])

  const prev = useCallback(() => {
    setIndex((i) => (total > 0 ? (i - 1 + total) % total : 0))
  }, [total])

  // Πληκτρολόγο: ← / → πλοήγηση, SPACE παύση/συνέχεια
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'ArrowRight') next()
      else if (e.key === 'ArrowLeft') prev()
      else if (e.key === ' ') { e.preventDefault(); setPlaying((p) => !p) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev])

  // Αυτόματη αναπαραγωγή: πρόοδος σε κάθε καθορισμένο δευτερόλεπτο
  useEffect(() => {
    if (!playing || total === 0) return
    const id = window.setInterval(next, seconds * 1000)
    return () => window.clearInterval(id)
  }, [playing, seconds, next, total])

  const slides = theme?.slides ?? []
  const frontSlide = slides[index]

  return (
    <div className="app-shell">
      <TopBar onToggleMenu={() => setMenuOpen((v) => !v)} onOpenEditor={() => setEditorOpen(true)} themeTitle={theme?.title} />

      <div className="app-main">
        <main className="stage">
          <PhotoStage slide={frontSlide} index={index} transition={transition} onNext={next} onPrev={prev} />

          <Controls
            playing={playing}
            onTogglePlay={() => setPlaying((p) => !p)}
            seconds={seconds}
            onSecondsChange={setSeconds}
            transition={transition}
            onTransitionChange={setTransition}
            onPrev={prev}
            onNext={next}
            showDescription={showDescription}
            onToggleDescription={() => setShowDescription((v) => !v)}
            index={index}
            total={total}
            disabled={total === 0}
          />
        </main>

        <DescriptionPanel slide={frontSlide} index={index} total={total} visible={showDescription} />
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
          setIndex(0)
          setEditorOpen(false)
        }}
      />
    </div>
  )
}