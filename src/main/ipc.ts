import { dialog, ipcMain, shell, type BrowserWindow } from 'electron';
import * as path from 'node:path';
import type { OpenResult, RecentPatch } from '../shared/types';
import type { RecentStore } from './recent';
import { readWordFile } from './wordFiles';

const MESSAGES = {
  type: 'Only Word files (.docx, .docm, .dotx) can be opened.',
  large: 'This file is too large to open.',
  missing: 'The file could not be found or read. It may have been moved or deleted.',
} as const;

export function registerIpc(getWindow: () => BrowserWindow | null, recent: RecentStore): void {
  async function openPath(p: string): Promise<OpenResult> {
    const r = await readWordFile(p);
    if (!r.ok) return { ok: false, missing: r.reason === 'missing', message: MESSAGES[r.reason] };
    await recent.add(p);
    return { ok: true, name: path.basename(p), path: p, data: r.data };
  }

  ipcMain.handle('recent:list', () => recent.list());
  ipcMain.handle('recent:remove', (_e, p: string) => recent.remove(p));
  ipcMain.handle('recent:clear', () => recent.clear());
  ipcMain.handle('recent:update', (_e, p: string, patch: RecentPatch) => recent.update(p, patch ?? {}));
  // Thumbnails read the file without touching the history.
  ipcMain.handle('file:read', async (_e, p: string) => {
    const r = await readWordFile(p);
    return r.ok ? { ok: true, data: r.data } : { ok: false };
  });
  ipcMain.handle('file:open-path', (_e, p: string) => openPath(p));
  ipcMain.handle('file:open-dialog', async (): Promise<OpenResult> => {
    const opts = { title: 'Open Word document', properties: ['openFile' as const], filters: [{ name: 'Word documents', extensions: ['docx', 'docm', 'dotx'] }] };
    const win = getWindow();
    const r = win ? await dialog.showOpenDialog(win, opts) : await dialog.showOpenDialog(opts);
    const first = r.filePaths[0];
    return r.canceled || !first ? { ok: false, canceled: true } : openPath(first);
  });
  ipcMain.handle('open-external', (_e, url: string) => {
    if (typeof url === 'string' && /^https:\/\//i.test(url)) return shell.openExternal(url);
    return undefined;
  });
}
