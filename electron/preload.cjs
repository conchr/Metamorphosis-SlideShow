const { contextBridge, ipcRenderer, webUtils } = require('electron')

contextBridge.exposeInMainWorld('desktop', {
  isDesktop: true,
  listShows: () => ipcRenderer.invoke('shows:list'),
  loadShow: (id) => ipcRenderer.invoke('shows:load', id),
  createShow: () => ipcRenderer.invoke('shows:create'),
  renameShow: (id, title) => ipcRenderer.invoke('shows:rename', id, title),
  addMedia: (id, kind) => ipcRenderer.invoke('shows:add-media', id, kind),
  addPaths: (id, kind, paths) => ipcRenderer.invoke('shows:add-paths', id, kind, paths),
  deleteSlide: (id, index) => ipcRenderer.invoke('shows:delete-slide', id, index),
  updateSlide: (id, index, patch) => ipcRenderer.invoke('shows:update-slide', id, index, patch),
  removeMedia: (id, kind, index) => ipcRenderer.invoke('shows:remove-media', id, kind, index),
  mergeShows: (title, ids) => ipcRenderer.invoke('shows:merge', title, ids),
  deleteShow: (id) => ipcRenderer.invoke('shows:delete', id),
  exportHtml: (id) => ipcRenderer.invoke('export:html', id),
  /** Πραγματικό path αρχείου από File object (drag&drop). */
  getPath: (file) => {
    try {
      return webUtils.getPathForFile(file)
    } catch {
      return null
    }
  },
})