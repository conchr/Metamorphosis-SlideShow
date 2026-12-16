import type { Theme, ThemeMeta } from './types'

/** Desktop API που εκτίθεται από το Electron preload (υπάρχει μόνο σε desktop). */
export interface DesktopApi {
  isDesktop: true
  listShows: () => Promise<ThemeMeta[]>
  loadShow: (id: string) => Promise<Theme>
  createShow: () => Promise<string | null>
  renameShow: (id: string, title: string) => Promise<string>
  deleteShow: (id: string) => Promise<boolean>
  exportHtml: (id: string) => Promise<string | null>
}

declare global {
  interface Window {
    desktop?: DesktopApi
    __SHOW__?: Theme
  }
}