interface Props {
  onToggleMenu: () => void
  onOpenLibrary: () => void
  themeTitle?: string
  isDesktop?: boolean
  onAddMedia?: () => void
  onAddMusic?: () => void
  onExportHtml?: () => void
}

/** Επάνω ράβδος: κουμπί «Slideshow» (βιβλιοθήκη), τίτλος, buttons επεξεργασίας/desktop. */
export function TopBar({ onToggleMenu, onOpenLibrary, themeTitle, isDesktop, onAddMedia, onAddMusic, onExportHtml }: Props) {
  return (
    <header className="topbar">
      <button className="icon-btn" onClick={onToggleMenu} title="Μενού προβολής" aria-label="Μενού προβολής">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      <button className="slideshow-btn" onClick={onOpenLibrary} title="Σελίδα Slideshows">
        🎞 Slideshow
      </button>
      <div className="topbar-titles">
        <h1>Μεταμόρφωση</h1>
        {themeTitle && <span className="topbar-theme">{themeTitle}</span>}
      </div>
      {isDesktop && onAddMedia && (
        <button className="ghost-btn" onClick={onAddMedia} title="Προσθήκη φωτογραφιών/βίντεο στο τρέχον slideshow">
          🖼 Προσθήκη εικόνων
        </button>
      )}
      {isDesktop && onAddMusic && (
        <button className="ghost-btn" onClick={onAddMusic} title="Προσθήκη μουσικής στο playlist">
          🎵 Μουσική
        </button>
      )}
      {isDesktop && onExportHtml && (
        <button className="ghost-btn" onClick={onExportHtml} title="Εξαγωγή αυτόνομου HTML">
          🌐 Export HTML
        </button>
      )}
      {!isDesktop && (
        <button className="ghost-btn" onClick={onOpenLibrary}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
          </svg>
          Επεξεργασία
        </button>
      )}
    </header>
  )
}