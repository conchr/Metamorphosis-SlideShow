import type { Theme, ThemeMeta } from './types'

const BASE = import.meta.env.BASE_URL

/** Σε εξαχθέν HTML το show ενσωματώνεται ως window.__SHOW__. */
function injectedShow(): Theme | undefined {
  return (window as unknown as { __SHOW__?: Theme }).__SHOW__
}

/** Φορτώνει τον κατάλογο των διαθέσιμων θεμάτων από public/themes/index.json. */
export async function loadThemeIndex(): Promise<ThemeMeta[]> {
  if (injectedShow()) {
    const s = injectedShow()!
    return [{ id: s.id, title: s.title, cover: s.cover ? `${BASE}${s.cover}` : undefined }]
  }
  const res = await fetch(`${BASE}themes/index.json`, { cache: 'no-cache' })
  if (!res.ok) throw new Error(`Δεν βρέθηκε ο κατάλογος θεμάτων (${res.status})`)
  const list = (await res.json()) as ThemeMeta[]
  return list.map((m) => ({ ...m, cover: m.cover ? `${BASE}themes/${m.cover}` : undefined }))
}

/** Φορτώνει ένα πλήρες θέμα και κανονικοποιεί τα src των μέσων. */
export async function loadTheme(meta: ThemeMeta): Promise<Theme> {
  if (injectedShow() && injectedShow()!.id === meta.id) {
    // Στα εξαχθέντα HTML τα src είναι ήδη σχετικά με το index.html (media/...)
    return injectedShow()!
  }
  const folder = `${BASE}themes/${meta.id}/`
  const res = await fetch(`${folder}theme.json`, { cache: 'no-cache' })
  if (!res.ok) throw new Error(`Δεν βρέθηκε το θέμα "${meta.title}" (${res.status})`)
  const theme = (await res.json()) as Theme
  theme.slides = theme.slides.map((s) => ({ ...s, src: folder + s.src }))
  if (theme.music) theme.music = theme.music.map((m) => folder + m)
  if (!theme.cover && meta.cover) theme.cover = meta.cover
  return theme
}