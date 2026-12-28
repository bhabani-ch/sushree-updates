const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('shop', {
  load: () => ipcRenderer.invoke('data:load'),
  save: text => ipcRenderer.invoke('data:save', text),
  saveExcel: (name, bytes) => ipcRenderer.invoke('file:saveExcel', { name, bytes }),
  backupToFolder: () => ipcRenderer.invoke('backup:toFolder'),
  restore: () => ipcRenderer.invoke('backup:restore'),
  openFolder: () => ipcRenderer.invoke('folder:open'),
  printHtml: (html, silent, size) => ipcRenderer.invoke('print:html', { html, silent, size }),
  info: () => ipcRenderer.invoke('app:info'),
  kvGet: name => ipcRenderer.invoke('kv:get', name),
  kvSet: (name, text) => ipcRenderer.invoke('kv:set', { name, text }),
  keepCopy: () => ipcRenderer.invoke('data:keepCopy'),
  checkUpdate: () => ipcRenderer.invoke('update:check'),
  restartForUpdate: () => ipcRenderer.invoke('update:restart'),
  onUpdateReady: cb => ipcRenderer.on('update:ready', (_e, info) => cb(info))
});
