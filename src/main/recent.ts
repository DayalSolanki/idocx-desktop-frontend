import { promises as fs } from 'node:fs';
import * as path from 'node:path';
import { MAX_RECENT, type RecentEntry, type RecentPatch } from '../shared/types';

/** The list of files opened before, kept in one JSON file. A missing or corrupt file just means "empty". */
export class RecentStore {
  constructor(private readonly file: string, private readonly max = MAX_RECENT) {}

  async list(): Promise<RecentEntry[]> {
    try {
      const raw: unknown = JSON.parse(await fs.readFile(this.file, 'utf8'));
      if (!Array.isArray(raw)) return [];
      return raw
        .filter((e) => e && typeof e.path === 'string' && typeof e.name === 'string' && typeof e.openedAt === 'number')
        .map((e): RecentEntry => ({ path: e.path, name: e.name, openedAt: e.openedAt, pinned: !!e.pinned, trashed: !!e.trashed }))
        .slice(0, this.max);
    } catch { return []; }
  }

  private async save(list: RecentEntry[]): Promise<void> {
    try {
      await fs.mkdir(path.dirname(this.file), { recursive: true });
      await fs.writeFile(this.file, JSON.stringify(list, null, 2), 'utf8');
    } catch { /* history is best-effort and must never break viewing */ }
  }

  /** Moves the file to the front. Keeps its pin and takes it out of the Trash. */
  async add(p: string, now = Date.now()): Promise<void> {
    const all = await this.list();
    const prev = all.find((e) => e.path === p);
    const rest = all.filter((e) => e.path !== p);
    await this.save([{ path: p, name: path.basename(p), openedAt: now, pinned: !!prev?.pinned, trashed: false }, ...rest].slice(0, this.max));
  }

  async update(p: string, patch: RecentPatch): Promise<void> {
    const all = await this.list();
    const e = all.find((x) => x.path === p);
    if (!e) return;
    if (typeof patch.pinned === 'boolean') e.pinned = patch.pinned;
    if (typeof patch.trashed === 'boolean') e.trashed = patch.trashed;
    await this.save(all);
  }

  async remove(p: string): Promise<void> { await this.save((await this.list()).filter((e) => e.path !== p)); }
  async clear(): Promise<void> { await this.save([]); }
}
