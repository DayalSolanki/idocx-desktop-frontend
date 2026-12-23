import type { RecentEntry } from '../shared/types';
import { h } from './lib/dom';
import { renderDocx } from './viewers/docxViewer';

interface Slot { node: HTMLElement | null; waiters: HTMLElement[] }

const cache = new Map<string, Slot>();
let queue: Promise<void> = Promise.resolve();

/** Puts a scaled-down first page into `paper`. Pages are made one at a time and remembered. */
export function fillThumbnail(paper: HTMLElement, entry: RecentEntry): void {
  const key = `${entry.path}|${entry.openedAt}`;
  const hit = cache.get(key);
  if (hit) {
    if (hit.node) paper.append(hit.node.cloneNode(true)); else hit.waiters.push(paper);
    return;
  }
  const slot: Slot = { node: null, waiters: [paper] };
  cache.set(key, slot);
  queue = queue.then(async () => {
    try {
      const r = await window.idocx.readFile(entry.path);
      if (!r.ok) return;
      const host = h('div', { style: 'position:fixed;left:-99999px;top:0;visibility:hidden' });
      host.append(await renderDocx(r.data));
      document.body.append(host);
      const section = host.querySelector('section');
      if (!section) { host.remove(); return; }
      const width = section.offsetWidth || 794;
      const target = Math.max(60, slot.waiters[0]?.clientWidth || 150);
      section.style.margin = '0';
      section.style.boxShadow = 'none';
      const scaled = h('div', { class: 'absolute top-0 left-0 origin-top-left pointer-events-none' }, ...host.querySelectorAll('style'), section);
      scaled.style.width = `${width}px`;
      scaled.style.transform = `scale(${target / width})`;
      host.remove();
      slot.node = scaled;
      slot.waiters.forEach((p, i) => { if (p.isConnected) p.append(i ? scaled.cloneNode(true) : scaled); });
    } catch { /* a missing thumbnail is fine */ } finally { slot.waiters = []; }
  });
}
