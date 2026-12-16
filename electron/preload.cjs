const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('desktop', {
  isDesktop: true,
  listShows: () => ipcRenderer.invoke('shows:list'),
  loadShow: (id) => ipcRenderer.invoke('shows:load', id),
  createShow: () => ipcRenderer.invoke('shows:create'),
  renameShow: (id, title) => ipcRenderer.invoke('shows:rename', id, title),
  addMedia: (id, kind) => ipcRenderer.invoke('shows:add-media', id, kind),
  deleteSlide: (id, index) => ipcRenderer.invoke('shows:delete-slide', id, index),
  updateSlide: (id, index, patch) => ipcRenderer.invoke('shows:update-slide', id, index, patch),
  removeMedia: (id, kind, index) => ipcRenderer.invoke('shows:remove-media', id, kind, index),
  mergeShows: (title, ids) => ipcRenderer.invoke('shows:merge', title, ids),
  deleteShow: (id) => ipcRenderer.invoke('shows:delete', id),
  exportHtml: (id) => ipcRenderer.invoke('export:html', id),
})