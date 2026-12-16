import type { Theme, ThemeMeta } from './types'

/** Desktop API που εκτίθεται από το Electron preload (υπάρχει μόνο σε desktop). */
export interface DesktopApi {
  isDesktop: true
  listShows: () => Promise<ThemeMeta[]>
  loadShow: (id: string) => Promise<Theme>
  createShow: () => Promise<string | null>
  renameShow: (id: string, title: string) => Promise<string>
  addMedia: (id: string, kind: 'media' | 'music') => Promise<Theme | null>
  addPaths: (id: string, kind: 'media' | 'music', paths: string[]) => Promise<Theme | null>
  deleteSlide: (id: string, index: number) => Promise<Theme>
  updateSlide: (id: string, index: number, patch: { title?: string; description?: string }) => Promise<Theme>
  removeMedia: (id: string, kind: 'media' | 'music', index: number) => Promise<Theme>
  mergeShows: (title: string, ids: string[]) => Promise<string | null>
  deleteShow: (id: string) => Promise<boolean>
  exportHtml: (id: string) => Promise<string | null>
  getPath: (file: File) => string | null
}

declare global {
  interface Window {
    desktop?: DesktopApi
    __SHOW__?: Theme
  }
}