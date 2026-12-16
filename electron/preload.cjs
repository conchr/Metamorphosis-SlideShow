const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('desktop', {
  isDesktop: true,
  listShows: () => ipcRenderer.invoke('shows:list'),
  loadShow: (id) => ipcRenderer.invoke('shows:load', id),
  createShow: () => ipcRenderer.invoke('shows:create'),
  renameShow: (id, title) => ipcRenderer.invoke('shows:rename', id, title),
  deleteShow: (id) => ipcRenderer.invoke('shows:delete', id),
  exportHtml: (id) => ipcRenderer.invoke('export:html', id),
})