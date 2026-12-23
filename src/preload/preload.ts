import { contextBridge, ipcRenderer, webUtils } from 'electron';
import type { IdocxApi } from '../shared/types';

const api: IdocxApi = {
  listRecent: () => ipcRenderer.invoke('recent:list'),
  removeRecent: (p) => ipcRenderer.invoke('recent:remove', p),
  clearRecent: () => ipcRenderer.invoke('recent:clear'),
  updateRecent: (p, patch) => ipcRenderer.invoke('recent:update', p, patch),
  readFile: (p) => ipcRenderer.invoke('file:read', p),
  openDialog: () => ipcRenderer.invoke('file:open-dialog'),
  openPath: (p) => ipcRenderer.invoke('file:open-path', p),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
};
contextBridge.exposeInMainWorld('idocx', api);

// Dropped files: File objects cannot cross the context bridge, so their paths are resolved here.
window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('drop', (e) => {
  e.preventDefault();
  const paths = Array.from(e.dataTransfer?.files ?? []).map((f) => webUtils.getPathForFile(f)).filter(Boolean);
  if (paths.length) window.postMessage({ type: 'idocx-drop', paths }, '*');
});
