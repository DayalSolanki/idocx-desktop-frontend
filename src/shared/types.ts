export interface RecentEntry {
  path: string;
  name: string;
  openedAt: number;
  pinned: boolean;
  trashed: boolean;
}

export interface RecentPatch { pinned?: boolean; trashed?: boolean }

export interface OpenedFile { ok: true; name: string; path: string; data: Uint8Array }
export interface OpenFailure { ok: false; canceled?: boolean; missing?: boolean; message?: string }
export type OpenResult = OpenedFile | OpenFailure;

export type ReadResult = { ok: true; data: Uint8Array } | { ok: false };

/** The API the preload script exposes to the renderer as `window.idocx`. */
export interface IdocxApi {
  listRecent(): Promise<RecentEntry[]>;
  removeRecent(path: string): Promise<void>;
  clearRecent(): Promise<void>;
  updateRecent(path: string, patch: RecentPatch): Promise<void>;
  readFile(path: string): Promise<ReadResult>;
  openDialog(): Promise<OpenResult>;
  openPath(path: string): Promise<OpenResult>;
  openExternal(url: string): Promise<void>;
}

export const WORD_EXTENSIONS = ['docx', 'docm', 'dotx'] as const;
export const MAX_RECENT = 50;
export const MAX_FILE_BYTES = 200 * 1024 * 1024;
