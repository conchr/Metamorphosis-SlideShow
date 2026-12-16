import type { Theme, ThemeMeta } from './types'

const BASE = import.meta.env.BASE_URL

/** Φορτώνει τον κατάλογο των διαθέσιμων θεμάτων από public/themes/index.json. */
export async function loadThemeIndex(): Promise<ThemeMeta[]> {
  const res = await fetch(`${BASE}themes/index.json`, { cache: 'no-cache' })
  if (!res.ok) throw new Error(`Δεν βρέθηκε ο κατάλογος θεμάτων (${res.status})`)
  const list = (await res.json()) as ThemeMeta[]
  return list.map((m) => ({ ...m, cover: m.cover ? `${BASE}themes/${m.cover}` : undefined }))
}

/** Φορτώνει ένα πλήρες θέμα και κανονικοποιεί τα src των φωτογραφιών. */
export async function loadTheme(meta: ThemeMeta): Promise<Theme> {
  const folder = `${BASE}themes/${meta.id}/`
  const res = await fetch(`${folder}theme.json`, { cache: 'no-cache' })
  if (!res.ok) throw new Error(`Δεν βρέθηκε το θέμα "${meta.title}" (${res.status})`)
  const theme = (await res.json()) as Theme
  theme.slides = theme.slides.map((s) => ({ ...s, src: folder + s.src }))
  if (!theme.cover && meta.cover) theme.cover = meta.cover
  return theme
}