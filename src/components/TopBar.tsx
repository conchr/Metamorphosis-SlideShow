interface Props {
  onToggleMenu: () => void
  onOpenEditor: () => void
  themeTitle?: string
  isDesktop?: boolean
  onNewShow?: () => void
  onAddMusic?: () => void
  onExportHtml?: () => void
}

/** Επάνω ράβδος: κουμπί μενού (↑Αριστερά), τίτλος, buttons επεξεργασίας/desktop. */
export function TopBar({ onToggleMenu, onOpenEditor, themeTitle, isDesktop, onNewShow, onAddMusic, onExportHtml }: Props) {
  return (
    <header className="topbar">
      <button className="icon-btn" onClick={onToggleMenu} title="Μενού θεμάτων" aria-label="Μενού θεμάτων">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      <div className="topbar-titles">
        <h1>Μεταμόρφωση</h1>
        {themeTitle && <span className="topbar-theme">{themeTitle}</span>}
      </div>
      {isDesktop && onNewShow && (
        <button className="ghost-btn" onClick={onNewShow} title="Νέο άδειο slideshow (μετονομασία automate στο μενού)">
          📁 Νέο slideshow
        </button>
      )}
      {isDesktop && themeTitle && (
        <button className="ghost-btn" onClick={onOpenEditor} title="Προσθήκη φωτογραφιών/βίντεο στο τρέχον slideshow">
          🖼 Προσθήκη εικόνων
        </button>
      )}
      {onAddMusic && (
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
        <button className="ghost-btn" onClick={onOpenEditor}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
          </svg>
          Επεξεργασία
        </button>
      )}
    </header>
  )
}