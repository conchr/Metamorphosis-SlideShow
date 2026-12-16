import { useCallback, useEffect, useRef, useState } from 'react'
import { TopBar } from './components/TopBar'
import { ThemesMenu } from './components/ThemesMenu'
import { DescriptionPanel } from './components/DescriptionPanel'
import { Controls } from './components/Controls'
import { PhotoStage } from './components/PhotoStage'
import { ShowPanel } from './components/ShowPanel'
import { Editor } from './components/Editor/Editor'
import { loadTheme, loadThemeIndex } from './theme-loader'
import type { Theme, ThemeMeta } from './types'
import type { TransitionSetting } from './transitions'

const TRANSITION_STORAGE_KEY = 'metamorphosis-transition'

export default function App() {
  const isDesktop = Boolean(window.desktop)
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
  const [renameId, setRenameId] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [musicTracks, setMusicTracks] = useState<string[]>([])
  const [musicIndex, setMusicIndex] = useState(0)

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

  const refreshList = useCallback(async () => {
    const list = isDesktop && window.desktop ? await window.desktop.listShows() : await loadThemeIndex()
    setThemeList(list)
    return list
  }, [isDesktop])

  // Φόρτωση καταλόγου θεμάτων + αυτόματο άνοιγμα του πρώτου
  useEffect(() => {
    refreshList()
      .then((list) => {
        if (list.length > 0) void openTheme(list[0])
      })
      .catch((err) => console.error(err))
  }, [refreshList, openTheme])

  // Desktop: νέο (άδειο) slideshow + ονομασία στο μενού
  const handleNewShow = useCallback(async () => {
    if (!window.desktop) return
    const id = await window.desktop.createShow()
    if (!id) return
    const list = await refreshList()
    const meta = list.find((m) => m.id === id)
    if (meta) await openTheme(meta)
    // Ανοιγμα μενού για ονομασία του new slideshow
    setMenuOpen(true)
    setRenameId(id)
  }, [refreshList, openTheme])

  // Desktop: ανανέωση του τρέχοντος slideshow από τη βιβλιοθήκη
  const reloadCurrent = useCallback(async () => {
    if (!window.desktop || !theme) return
    const loaded = await window.desktop.loadShow(theme.id)
    setTheme(loaded)
    await refreshList()
  }, [theme, refreshList])

  // Desktop: «Επεξεργασία» = προσθήκη φωτογραφιών/βίντεο στο τρέχον slideshow
  const handleAddMedia = useCallback(async () => {
    if (!window.desktop) {
      setEditorOpen(true)
      return
    }
    if (!theme) return
    const updated = await window.desktop.addMedia(theme.id, 'media')
    if (updated) await reloadCurrent()
  }, [theme, reloadCurrent])

  // Desktop: προσθήκη μουσικών κομματιών στο playlist
  const handleAddMusic = useCallback(async () => {
    if (!window.desktop || !theme) return
    const updated = await window.desktop.addMedia(theme.id, 'music')
    if (updated) await reloadCurrent()
  }, [theme, reloadCurrent])

  // Σύνθεμα: ένωση πολλών slideshow σε έναneo που παίζει αυτόματα κατά σειρά
  const handleMerge = useCallback(async (ids: string[]) => {
    if (!window.desktop || ids.length === 0) return
    const id = await window.desktop.mergeShows(`Σύνθεμα ${ids.length} slideshow`, ids)
    if (!id) return
    const list = await refreshList()
    const meta = list.find((m) => m.id === id)
    if (meta) await openTheme(meta)
  }, [refreshList, openTheme])

  const handleRename = useCallback(async (id: string, title: string) => {
    if (!window.desktop) return
    await window.desktop.renameShow(id, title)
    setTheme((t) => (t && t.id === id ? { ...t, title } : t))
    await refreshList()
  }, [refreshList])

  const handleExportHtml = useCallback(async () => {
    if (!window.desktop || !theme) return
    const dest = await window.desktop.exportHtml(theme.id)
    if (dest) alert(`Το slideshow εξήχθη επιτυχώς στο:\n${dest}`)
  }, [theme])

  // Επεξεργασία slide/μουσικής στο δεξί panel (desktop)
  const handleUpdateSlide = useCallback(async (index: number, patch: { title?: string; description?: string }) => {
    if (!window.desktop || !theme) return
    await window.desktop.updateSlide(theme.id, index, patch)
    const loaded = await window.desktop.loadShow(theme.id)
    setTheme(loaded)
  }, [theme])

  const handleRemoveSlide = useCallback(async (index: number) => {
    if (!window.desktop || !theme) return
    await window.desktop.removeMedia(theme.id, 'media', index)
    setIndex((i) => Math.min(i, Math.max(0, (theme.slides.length - 2))))
    const loaded = await window.desktop.loadShow(theme.id)
    setTheme(loaded)
  }, [theme])

  const handleRemoveMusic = useCallback(async (index: number) => {
    if (!window.desktop || !theme) return
    await window.desktop.removeMedia(theme.id, 'music', index)
    const loaded = await window.desktop.loadShow(theme.id)
    setTheme(loaded)
  }, [theme])

  // Μουσικό playlist: αναπαραγωγή κατά σειρά σε looping
  useEffect(() => {
    setMusicTracks(theme?.music ?? [])
    setMusicIndex(0)
  }, [theme])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (musicTracks.length > 0 && musicIndex < musicTracks.length) {
      audio.src = musicTracks[musicIndex]
      void audio.play().catch(() => { /* ο browser απαιτεί αλληλεπίδραση του χρήστη πριν τον ήχο */ })
    } else {
      audio.pause()
    }
  }, [musicTracks, musicIndex])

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
      <audio
        ref={audioRef}
        onEnded={() => setMusicIndex((i) => (musicTracks.length > 0 ? (i + 1) % musicTracks.length : 0))}
      />
      <TopBar
        onToggleMenu={() => setMenuOpen((v) => !v)}
        onOpenEditor={() => void handleAddMedia()}
        themeTitle={theme?.title}
        isDesktop={isDesktop}
        onNewShow={handleNewShow}
        onAddMusic={isDesktop && theme ? handleAddMusic : undefined}
        onExportHtml={handleExportHtml}
      />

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

        {isDesktop && theme ? (
          <ShowPanel
            theme={theme}
            onAddMedia={() => void handleAddMedia()}
            onAddMusic={() => void handleAddMusic()}
            onUpdateSlide={(i, patch) => void handleUpdateSlide(i, patch)}
            onRemoveSlide={(i) => void handleRemoveSlide(i)}
            onRemoveMusic={(i) => void handleRemoveMusic(i)}
          />
        ) : (
          <DescriptionPanel slide={frontSlide} index={index} total={total} visible={showDescription} />
        )}
      </div>

      <ThemesMenu
        open={menuOpen}
        themes={themeList}
        currentId={theme?.id}
        onSelect={(m) => void openTheme(m)}
        onClose={() => { setMenuOpen(false); setRenameId(null) }}
        onRename={isDesktop ? handleRename : undefined}
        renameId={renameId}
        onRenameDone={() => setRenameId(null)}
        onMerge={isDesktop ? handleMerge : undefined}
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