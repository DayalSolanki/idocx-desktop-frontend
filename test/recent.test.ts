import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { RecentStore } from '../src/main/recent';

let dir: string;
let store: RecentStore;
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'idocx-')); store = new RecentStore(join(dir, 'recent.json'), 3); });
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('RecentStore', () => {
  it('starts empty', async () => expect(await store.list()).toEqual([]));
  it('puts the newest first and keeps only the maximum', async () => {
    for (const [i, n] of ['a', 'b', 'c', 'd'].entries()) await store.add(join(dir, `${n}.docx`), i + 1);
    expect((await store.list()).map((e) => e.name)).toEqual(['d.docx', 'c.docx', 'b.docx']);
  });
  it('keeps the pin when a file is opened again and takes it out of the Trash', async () => {
    const p = join(dir, 'a.docx');
    await store.add(p, 1);
    await store.update(p, { pinned: true, trashed: true });
    await store.add(p, 2);
    expect(await store.list()).toMatchObject([{ path: p, openedAt: 2, pinned: true, trashed: false }]);
  });
  it('removes and clears', async () => {
    await store.add(join(dir, 'a.docx'), 1);
    await store.add(join(dir, 'b.docx'), 2);
    await store.remove(join(dir, 'a.docx'));
    expect(await store.list()).toHaveLength(1);
    await store.clear();
    expect(await store.list()).toEqual([]);
  });
});
