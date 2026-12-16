const { app, BrowserWindow, ipcMain, dialog, protocol, net } = require('electron')
const path = require('path')
const fs = require('fs')
const { pathToFileURL } = require('url')

const IMAGE_EXT = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp']
const AUDIO_EXT = ['.mp3', '.wav', '.m4a', '.ogg', '.flac']
const VIDEO_EXT = ['.mp4', '.webm', '.mov', '.mkv']

const showsDir = () => path.join(app.getPath('userData'), 'shows')
const distDir = () => path.join(__dirname, '..', 'dist')
const toFileUrl = (p) => 'file:///' + p.replace(/\\/g, '/')

// Το προσαρμοσμένο scheme 'app://' επιτρέπει ES modules από τοπικά αρχεία (χωρίς CORS)
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
])

function ensureShowsDir() {
  fs.mkdirSync(showsDir(), { recursive: true })
}

function readShow(id) {
  const p = path.join(showsDir(), id, 'show.json')
  return JSON.parse(fs.readFileSync(p, 'utf8'))
}

function resolveShow(show, id) {
  // Media μέσω του ασφαλιστούς app:// scheme (τα file:// μπλοκάρονται από το Chromium)
  const base = `app://localhost/@media/${encodeURIComponent(id)}`
  const out = { ...show }
  out.slides = (show.slides || []).map((s) => ({ ...s, src: `${base}/${encodeURIComponent(s.src)}` }))
  if (show.music) {
    const mus = Array.isArray(show.music) ? show.music : [show.music]
    out.music = mus.map((m) => `${base}/${encodeURIComponent(m)}`)
  }
  return out
}

ipcMain.handle('shows:list', () => {
  ensureShowsDir()
  return fs
    .readdirSync(showsDir())
    .map((id) => {
      try {
        const s = readShow(id)
        return {
          id,
          title: s.title || id,
          slideCount: (s.slides || []).length,
          cover: s.cover ? `app://localhost/@media/${encodeURIComponent(id)}/${encodeURIComponent(s.cover)}` : undefined,
        }
      } catch {
        return null
      }
    })
    .filter(Boolean)
    .sort((a, b) => a.title.localeCompare(b.title, 'el'))
})

ipcMain.handle('shows:load', (_e, id) => resolveShow(readShow(id), id))

ipcMain.handle('shows:rename', (_e, id, title) => {
  const p = path.join(showsDir(), id, 'show.json')
  const show = JSON.parse(fs.readFileSync(p, 'utf8'))
  show.title = String(title).trim() || show.title
  fs.writeFileSync(p, JSON.stringify(show, null, 2))
  return show.title
})

ipcMain.handle('shows:create', async () => {
  // Δημιουργεί άδειο slideshow — η ονομασία δίνεται στο μενού (rename) (rename)
  const id = `show-${Date.now()}`
  fs.mkdirSync(path.join(showsDir(), id, 'media'), { recursive: true })
  fs.writeFileSync(
    path.join(showsDir(), id, 'show.json'),
    JSON.stringify({ id, title: 'Νέο slideshow', slides: [], music: [] }, null, 2),
  )
  return id
})

/** Ανάπτυξη φάκελου → αρχεία μέσων (έως 2 βάθη), φιλτραρισμένα ανά kind. */
function collectFromDir(dir, kind, out, depth = 0) {
  if (depth > 2) return
  let entries
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true })
  } catch {
    return
  }
  for (const ent of entries) {
    const fp = path.join(dir, ent.name)
    if (ent.isDirectory()) {
      collectFromDir(fp, kind, out, depth + 1)
    } else {
      const ext = path.extname(ent.name).toLowerCase()
      const ok = kind === 'music' ? AUDIO_EXT.includes(ext) : IMAGE_EXT.includes(ext) || VIDEO_EXT.includes(ext)
      if (ok) out.push(fp)
    }
  }
}

/** Κοινή λογική εισαγωγής μέσων. Δέχεται αρχεία ΚΑΙ φακέλους (μαζική εισαγωγή). */
function addMediaFromPaths(id, kind, filePaths) {
  const show = readShow(id)
  const mediaDir = path.join(showsDir(), id, 'media')
  fs.mkdirSync(mediaDir, { recursive: true })

  const sources = []
  for (const f of filePaths) {
    if (!f) continue
    try {
      if (!fs.existsSync(f)) continue
      if (fs.statSync(f).isDirectory()) {
        collectFromDir(f, kind, sources)
      } else {
        sources.push(f)
      }
    } catch {
      /* ignore */
    }
  }

  let counter = show.slides.length + (Array.isArray(show.music) ? show.music.length : show.music ? 1 : 0)
  let added = 0

  for (const src of sources) {
    const ext = path.extname(src).toLowerCase()
    if (kind === 'music') {
      if (!AUDIO_EXT.includes(ext)) continue
      const name = `music-${String(counter).padStart(3, '0')}${ext}`
      counter++
      fs.copyFileSync(src, path.join(mediaDir, name))
      const current = Array.isArray(show.music) ? show.music : show.music ? [show.music] : []
      show.music = [...current, name]
      added++
    } else {
      if (!IMAGE_EXT.includes(ext) && !VIDEO_EXT.includes(ext)) continue
      const name = `${String(counter).padStart(3, '0')}${ext}`
      counter++
      fs.copyFileSync(src, path.join(mediaDir, name))
      show.slides.push({ src: name, type: VIDEO_EXT.includes(ext) ? 'video' : 'photo' })
      if (!show.cover) show.cover = name
      added++
    }
  }

  if (added > 0) {
    fs.writeFileSync(path.join(showsDir(), id, 'show.json'), JSON.stringify(show, null, 2))
  }
  return { added, show: added > 0 ? show : null }
}

// Θυμάται τον τελευταίο φάκελο που χρησιμοποίησε ο χρήστης
const lastPathFile = () => path.join(app.getPath('userData'), 'dialog-last.json')
function getLastDir() {
  try {
    const j = JSON.parse(fs.readFileSync(lastPathFile(), 'utf8'))
    return j.dir && fs.existsSync(j.dir) ? j.dir : undefined
  } catch {
    return undefined
  }
}
function setLastDir(dir) {
  try {
    fs.writeFileSync(lastPathFile(), JSON.stringify({ dir }))
  } catch {
    /* ignore */
  }
}

/** Προσθήκη μέσων: ΧΩΡΙΣ φίλτρα extensions (αυτά «τρώνουν» αρχεία σε ορισμένα Windows) — δέχεται και ΦΑΚΕΛΛΟΥΣ. */
ipcMain.handle('shows:add-media', async (event, id, kind) => {
  const parent = BrowserWindow.fromWebContents(event.sender)
  const options = {
    title: kind === 'music' ? 'Επιλέξτε τραγούδια ή ολόκληρο φάκελο' : 'Επιλέξτε φωτογραφίες/βίντεο ή ολόκληρο φάκελο',
    buttonLabel: 'Εισαγωγή',
    defaultPath: getLastDir() ?? (kind === 'music' ? app.getPath('music') : app.getPath('pictures')),
    properties: ['openFile', 'openDirectory', 'multiSelections'],
  }
  const { canceled, filePaths } = parent ? await dialog.showOpenDialog(parent, options) : await dialog.showOpenDialog(options)
  if (canceled || !filePaths.length) return null

  try {
    setLastDir(path.dirname(filePaths[0]))
  } catch {
    /* ignore */
  }

  const { added, show } = addMediaFromPaths(id, kind, filePaths)
  return added > 0 ? show : null
})/** Εισαγωγή μέσων από drag&drop (paths από το preload). */
ipcMain.handle('shows:add-paths', (_e, id, kind, paths) => {
  if (!Array.isArray(paths) || !paths.length) return null
  const { added, show } = addMediaFromPaths(id, kind, paths)
  return added > 0 ? show : null
})

ipcMain.handle('shows:delete-slide', (_e, id, index) => {
  const show = readShow(id)
  if (index < 0 || index >= show.slides.length) return show
  show.slides.splice(index, 1)
  if (show.cover && show.slides.length === 0) delete show.cover
  fs.writeFileSync(path.join(showsDir(), id, 'show.json'), JSON.stringify(show, null, 2))
  return show
})

/** Ενημέρωση τίτλου/περιγραφής ενός slide. */
ipcMain.handle('shows:update-slide', (_e, id, index, patch) => {
  const show = readShow(id)
  const s = show.slides[index]
  if (!s) return show
  if (typeof patch.title === 'string') s.title = patch.title
  if (typeof patch.description === 'string') s.description = patch.description
  fs.writeFileSync(path.join(showsDir(), id, 'show.json'), JSON.stringify(show, null, 2))
  return show
})

/** Διαγραφή μέσου: kind 'media' (slide) ή 'music' (τραγούδι playlist). */
ipcMain.handle('shows:remove-media', (_e, id, kind, index) => {
  const show = readShow(id)
  const mediaDir = path.join(showsDir(), id, 'media')
  if (kind === 'music') {
    const mus = Array.isArray(show.music) ? show.music : show.music ? [show.music] : []
    const [removed] = mus.splice(index, 1)
    if (removed) {
      const p = path.join(mediaDir, removed)
      if (fs.existsSync(p)) fs.rmSync(p, { force: true })
    }
    show.music = mus
  } else {
    const [removed] = show.slides.splice(index, 1)
    if (removed) {
      const p = path.join(mediaDir, removed.src)
      if (fs.existsSync(p)) fs.rmSync(p, { force: true })
    }
    show.cover = show.slides[0]?.src
  }
  fs.writeFileSync(path.join(showsDir(), id, 'show.json'), JSON.stringify(show, null, 2))
  return show
})

/** Ένωση πολλών slideshow σε ένα νέο (σειρά αναπαραγωγής). */
ipcMain.handle('shows:merge', async (_e, title, ids) => {
  const newId = `show-${Date.now()}`
  const mediaDir = path.join(showsDir(), newId, 'media')
  fs.mkdirSync(mediaDir, { recursive: true })

  const slides = []
  const music = []
  let counter = 0

  for (const sid of ids) {
    let show
    try {
      show = readShow(sid)
    } catch {
      continue
    }
    const srcMedia = path.join(showsDir(), sid, 'media')
    for (const s of show.slides || []) {
      const ext = path.extname(s.src).toLowerCase()
      const name = `${String(counter).padStart(3, '0')}${ext}`
      counter++
      const src = path.join(srcMedia, s.src)
      if (fs.existsSync(src)) fs.copyFileSync(src, path.join(mediaDir, name))
      slides.push({ src: name, type: s.type, title: s.title, description: s.description })
    }
    const mus = Array.isArray(show.music) ? show.music : show.music ? [show.music] : []
    for (const m of mus) {
      const name = `m-${String(counter).padStart(3, '0')}${path.extname(m).toLowerCase()}`
      counter++
      const src = path.join(srcMedia, m)
      if (fs.existsSync(src)) fs.copyFileSync(src, path.join(mediaDir, name))
      music.push(name)
    }
  }

  fs.writeFileSync(
    path.join(showsDir(), newId, 'show.json'),
    JSON.stringify({ id: newId, title: title || 'Σύνθετο slideshow', cover: slides[0]?.src, slides, music }, null, 2),
  )
  return newId
})

ipcMain.handle('shows:delete', (_e, id) => {
  fs.rmSync(path.join(showsDir(), id), { recursive: true, force: true })
  return true
})

ipcMain.handle('export:html', async (event, id) => {
  const parent = BrowserWindow.fromWebContents(event.sender)
  const options = {
    title: 'Επιλέξτε φάκελο προορισμού για την εξαγωγή',
    properties: ['openDirectory', 'createDirectory'],
  }
  const { canceled, filePaths } = parent ? await dialog.showOpenDialog(parent, options) : await dialog.showOpenDialog(options)
  if (canceled || !filePaths[0]) return null

  const dist = distDir()
  const indexPath = path.join(dist, 'index.html')
  if (!fs.existsSync(indexPath)) {
    dialog.showErrorBox('Έλειπε το build', 'Τρέξτε πρώτα "npm run desktop" για να χτιστεί η εφαρμογή.')
    return null
  }

  const show = readShow(id)
  const dest = path.join(filePaths[0], id)
  const mediaDest = path.join(dest, 'media')
  fs.mkdirSync(mediaDest, { recursive: true })

  // Αντιγραφή των μέσων που χρησιμοποιεί το show
  const srcMedia = path.join(showsDir(), id, 'media')
  const names = new Set(show.slides.map((s) => s.src))
  if (show.music) names.add(show.music)
  for (const n of names) {
    const src = path.join(srcMedia, n)
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(mediaDest, n))
  }

  // Αυτόνομο index.html: inline JS/CSS + ενσωματωμένα δεδομένα show
  let html = fs.readFileSync(indexPath, 'utf8')
  html = html.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, (_m, asset) => {
    const code = fs.readFileSync(path.join(dist, asset.replace(/^\.\//, '')), 'utf8')
    return `<script type="module">${code}</script>`
  })
  html = html.replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/, (_m, asset) => {
    const css = fs.readFileSync(path.join(dist, asset.replace(/^\.\//, '')), 'utf8')
    return `<style>${css}</style>`
  })
  const showData = JSON.stringify(show).replace(/</g, '\\u003c')
  html = html.replace('<head>', `<head><script>window.__SHOW__=${showData}</script>`)
  fs.writeFileSync(path.join(dest, 'index.html'), html)

  return dest
})

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    backgroundColor: '#0b1020',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false, // απαιτείται για webUtils.getPathForFile (drag&drop)
    },
  })

  if (process.argv.includes('--dev')) {
    win.loadURL('http://localhost:5173')
  } else {
    win.loadURL('app://localhost/index.html')
  }

  // Διαγνωστικά: εμφάνιση σφαλμάτων φόρτωσης
  win.webContents.on('did-fail-load', (_e, code, desc, url) => {
    console.error(`[load-fail] ${code} ${desc} ${url}`)
  })
  win.webContents.on('did-finish-load', () => {
    win.webContents.executeJavaScript('Boolean(window.desktop)').then((ok) => {
      console.log(`[desktop-api] window.desktop = ${ok}`)
    }).catch(() => console.log('[desktop-api] εκτέλεση απέτυχε'))
  })
  win.webContents.on('render-process-gone', (_e, details) => {
    console.error('[renderer-gone]', JSON.stringify(details))
  })
  win.webContents.on('console-message', (_e, level, message) => {
    if (level >= 2) console.error('[renderer]', message)
  })
}

app.whenReady().then(() => {
  // Εξυπηρέτηση αρχείων από το scheme app:// (φάκελος dist/ + media slideshow)
  protocol.handle('app', (request) => {
    const u = new URL(request.url)
    const p = decodeURIComponent(u.pathname)

    // Media slideshow: app://localhost/@media/<id>/<file>
    if (p.startsWith('/@media/')) {
      const rest = p.slice('/@media/'.length)
      const slash = rest.indexOf('/')
      if (slash < 0) return new Response('Not found', { status: 404 })
      const sid = rest.slice(0, slash)
      const file = rest.slice(slash + 1)
      const fp = path.join(showsDir(), sid, 'media', file)
      if (!fp.startsWith(showsDir()) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        return new Response('Not found', { status: 404 })
      }
      return net.fetch(pathToFileURL(fp).toString())
    }

    let filePath = path.join(distDir(), p)
    // Ασφάλεια: εξυπηρέτηση μόνο από τον φάκελο dist
    if (!filePath.startsWith(distDir())) {
      return new Response('Forbidden', { status: 403 })
    }
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(distDir(), 'index.html')
    }
    return net.fetch(pathToFileURL(filePath).toString())
  })

  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

