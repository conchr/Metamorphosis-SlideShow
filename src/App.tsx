import { useCallback, useEffect, useRef, useState } from 'react'
import { TopBar } from './components/TopBar'
import { ThemesMenu } from './components/ThemesMenu'
import { DescriptionPanel } from './components/DescriptionPanel'
import { Controls } from './components/Controls'
import { PhotoStage } from './components/PhotoStage'
import { ShowPanel } from './components/ShowPanel'
import { Library } from './components/Library'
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
  const [view, setView] = useState<'player' | 'library'>('player')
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
      // ΣΕ desktop: φόρτωση μέσω Electron API (τα shows δεν είναι themes του web)
      const t = isDesktop && window.desktop ? await window.desktop.loadShow(meta.id) : await loadTheme(meta)
      setTheme(t)
      setIndex(0)
      setMenuOpen(false)
    } catch (err) {
      console.error(err)
    }
  }, [isDesktop])

  const refreshList = useCallback(async () => {
    const list = isDesktop && window.desktop ? await window.desktop.listShows() : await loadThemeIndex()
    setThemeList(list)
    return list
  }, [isDesktop])

  // Φόρτωση καταλόγου θεμάτων + αυτόματο άνοιγμα του πρώτου
  useEffect(() => {
    refreshList()
      .then((list) => {
        if (list.length > 0) {
          void openTheme(list[0])
        } else if (isDesktop) {
          // Χωρίς slideshow βιβλιοθήκη: απευθείας στη σελίδα βιβλιοθήκης
          setView('library')
        }
      })
      .catch((err) => console.error(err))
  }, [refreshList, openTheme, isDesktop])

  // Desktop: νέο (άδειο) slideshow — από τη σελίδα βιβλιοθήκης, με αυτόματο άνοιγμα
  const handleNewShow = useCallback(async () => {
    if (!window.desktop) return
    const id = await window.desktop.createShow()
    if (!id) return
    const list = await refreshList()
    const meta = list.find((m) => m.id === id)
    if (meta) {
      await openTheme(meta)
      setView('player')
    }
  }, [refreshList, openTheme])

  // Διαγραφή slideshow από τη βιβλιοθήκη
  const handleDeleteShow = useCallback(async (id: string) => {
    if (!window.desktop) return
    await window.desktop.deleteShow(id)
    if (theme?.id === id) setTheme(null)
    await refreshList()
  }, [theme, refreshList])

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

  // Drag & drop: ρίψη αρχείων στο παράθυρο → αυτόματη εισαγωγή (ήχος → playlist, εικόνα/βίντεο → slides)
  const [dropActive, setDropActive] = useState(false)
  const dragCounter = useRef(0)

  useEffect(() => {
    const onDragOver = (e: DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
    }
    const onDragEnter = (e: DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      if (!e.dataTransfer?.types.includes('Files')) return
      dragCounter.current += 1
      setDropActive(true)
    }
    const onDragLeave = (e: DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      dragCounter.current = Math.max(0, dragCounter.current - 1)
      if (dragCounter.current === 0) setDropActive(false)
    }
    const onDrop = async (e: DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      dragCounter.current = 0
      setDropActive(false)
      if (!window.desktop || !theme || !e.dataTransfer?.files.length) return
      const paths: string[] = []
      for (const file of Array.from(e.dataTransfer.files)) {
        const p = window.desktop.getPath(file)
        if (p) paths.push(p)
      }
      if (!paths.length) return
      const AUDIO = ['.mp3', '.wav', '.m4a', '.ogg', '.flac']
      const musicPaths = paths.filter((p) => AUDIO.includes(p.slice(p.lastIndexOf('.')).toLowerCase()))
      const mediaPaths = paths.filter((p) => !musicPaths.includes(p))
      if (musicPaths.length) await window.desktop.addPaths(theme.id, 'music', musicPaths)
      if (mediaPaths.length) await window.desktop.addPaths(theme.id, 'media', mediaPaths)
      await reloadCurrent()
    }

    window.addEventListener('dragover', onDragOver)
    window.addEventListener('dragenter', onDragEnter)
    window.addEventListener('dragleave', onDragLeave)
    window.addEventListener('drop', onDrop)
    return () => {
      window.removeEventListener('dragover', onDragOver)
      window.removeEventListener('dragenter', onDragEnter)
      window.removeEventListener('dragleave', onDragLeave)
      window.removeEventListener('drop', onDrop)
    }
  }, [theme, reloadCurrent])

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

  // Πληκτρολόγο: ← / → πλοήγηση, SPACE παύση/συνέχεια (όχι μέσα σε πεδία κειμένου)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t.isContentEditable) return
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
      {dropActive && (
        <div className="drop-overlay">
          <div className="drop-box">
            <p style={{ fontSize: 44 }}>📥</p>
            <p><strong>Απελευθερώστε τα αρχεία εδώ</strong></p>
            <p className="drop-hint">Εικόνες/βίντεο → slideshow · Μουσική → playlist</p>
          </div>
        </div>
      )}
      <audio
        ref={audioRef}
        onEnded={() => setMusicIndex((i) => (musicTracks.length > 0 ? (i + 1) % musicTracks.length : 0))}
      />
      <TopBar
        onToggleMenu={() => setMenuOpen((v) => !v)}
        onOpenLibrary={() => setView(view === 'library' ? 'player' : 'library')}
        themeTitle={view === 'player' ? theme?.title : undefined}
        isDesktop={isDesktop}
        onAddMedia={isDesktop && theme ? handleAddMedia : undefined}
        onAddMusic={isDesktop && theme ? handleAddMusic : undefined}
        onExportHtml={isDesktop && theme ? handleExportHtml : undefined}
      />

      {view === 'library' && isDesktop ? (
        <Library
          shows={themeList}
          currentId={theme?.id}
          onOpen={(m) => {
            void openTheme(m)
            setView('player')
          }}
          onCreate={() => void handleNewShow()}
          onRename={(id, title) => void handleRename(id, title)}
          onDelete={(id) => void handleDeleteShow(id)}
        />
      ) : (
        <div className="app-main">
          <main className="stage">
            <PhotoStage
              slide={frontSlide}
              index={index}
              transition={transition}
              onNext={next}
              onPrev={prev}
              onAddMedia={isDesktop && theme ? handleAddMedia : undefined}
              onCreateShow={isDesktop && !theme ? handleNewShow : undefined}
            />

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
              onSelectSlide={setIndex}
            />
          ) : (
            <DescriptionPanel slide={frontSlide} index={index} total={total} visible={showDescription} />
          )}
        </div>
      )}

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