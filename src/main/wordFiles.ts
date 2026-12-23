import { promises as fs } from 'node:fs';
import * as path from 'node:path';
import { MAX_FILE_BYTES, WORD_EXTENSIONS } from '../shared/types';

export const isWordFile = (p: unknown): p is string =>
  typeof p === 'string' && (WORD_EXTENSIONS as readonly string[]).includes(path.extname(p).slice(1).toLowerCase());

export type WordRead = { ok: true; data: Buffer } | { ok: false; reason: 'type' | 'large' | 'missing' };

/** Reads a Word file from disk, refusing other types and very large files. */
export async function readWordFile(p: string): Promise<WordRead> {
  if (!isWordFile(p)) return { ok: false, reason: 'type' };
  try {
    const stat = await fs.stat(p);
    if (!stat.isFile()) return { ok: false, reason: 'missing' };
    if (stat.size > MAX_FILE_BYTES) return { ok: false, reason: 'large' };
    return { ok: true, data: await fs.readFile(p) };
  } catch {
    return { ok: false, reason: 'missing' };
  }
}
