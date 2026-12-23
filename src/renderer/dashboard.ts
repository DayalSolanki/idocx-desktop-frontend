import type { RecentEntry, RecentPatch } from '../shared/types';
import { button, h, raw } from './lib/dom';
import { formatWhen, greeting } from './lib/format';
import { HERO_ART, ICON } from './lib/icons';
import { fillThumbnail } from './thumbnails';

export type DashboardView = 'home' | 'all' | 'pinned' | 'trash';

export interface DashboardActions {
  openFile(path: string): void;
  openDialog(): void;
  go(view: DashboardView): void;
  update(path: string, patch: RecentPatch): void;
  remove(path: string): void;
}

type CardMode = 'normal' | 'trash';

function card(entry: RecentEntry, mode: CardMode, a: DashboardActions): HTMLElement {
  const paper = h('div', { class: 'relative size-full overflow-hidden rounded-t-[3px] bg-white shadow-[0_1px_4px_rgba(20,18,43,.12)]' });
  const thumb = button('block h-32 w-full overflow-hidden bg-word-tint px-3.5 pt-3.5 text-left disabled:opacity-75', paper);
  if (mode === 'trash') thumb.disabled = true; else thumb.addEventListener('click', () => a.openFile(entry.path));
  requestAnimationFrame(() => fillThumbnail(paper, entry));

  const name = h('div', { class: 'truncate text-[15px] font-semibold', title: entry.path }, entry.name);
  const meta = h('div', { class: 'flex items-center gap-2.5 py-3.5 pr-3 pl-3.5' },
    h('span', { class: 'badge size-6 text-[13px]' }, 'W'),
    h('div', { class: 'min-w-0 flex-1' }, name, h('div', { class: 'mt-0.5 truncate text-[13px] text-muted' }, formatWhen(entry.openedAt))));

  if (mode === 'trash') {
    const restore = button('text-btn', 'Restore');
    restore.addEventListener('click', () => a.update(entry.path, { trashed: false }));
    const del = button('text-btn', 'Delete');
    del.title = 'Remove from the list for good';
    del.addEventListener('click', () => a.remove(entry.path));
    meta.append(h('div', { class: 'flex gap-1' }, restore, del));
  } else {
    const pin = raw('button', { type: 'button', title: entry.pinned ? 'Unpin' : 'Pin', class: `icon-btn ${entry.pinned ? 'text-accent' : 'hidden group-hover:flex'}` }, ICON.pin);
    pin.addEventListener('click', () => a.update(entry.path, { pinned: !entry.pinned }));
    const del = raw('button', { type: 'button', title: 'Move to Trash', class: 'icon-btn hidden group-hover:flex' }, ICON.trashSmall);
    del.addEventListener('click', () => a.update(entry.path, { trashed: true }));
    meta.append(pin, del);
  }
  return h('div', { class: 'card group' }, thumb, meta);
}

const grid = (cls: string, entries: RecentEntry[], mode: CardMode, a: DashboardActions): HTMLElement => h('div', { class: cls }, ...entries.map((e) => card(e, mode, a)));
const sectionHead = (title: string, ...extra: Node[]): HTMLElement => h('div', { class: 'mt-8 mb-4 flex items-baseline justify-between' }, h('h2', { class: 'm-0 text-xl font-bold' }, title), ...extra);
const linkButton = (label: string, onClick: () => void): HTMLButtonElement => {
  const b = button('text-sm font-semibold text-accent', label);
  b.addEventListener('click', onClick);
  return b;
};

function hero(a: DashboardActions): HTMLElement {
  const create = raw('button', { type: 'button', class: 'hero-btn', disabled: true, title: 'Creating documents is not available yet' },
    `<span class="flex size-7 items-center justify-center rounded-lg bg-accent text-white">${ICON.plus}</span><span class="flex-1 text-left">Create</span>${ICON.chevron}`);
  const open = raw('button', { type: 'button', class: 'hero-btn' },
    `<span class="flex size-7 items-center justify-center text-accent">${ICON.folder}</span><span class="flex-1 text-left">Open file</span>`);
  open.addEventListener('click', () => a.openDialog());
  const el = h('section', { class: 'relative min-h-[272px] overflow-hidden rounded-[28px] bg-linear-to-br from-hero to-[#2f1f9c] px-[34px] pt-9 pb-[34px] text-white' },
    h('h1', { class: 'mb-2.5 text-[40px] leading-tight font-bold tracking-tight' }, greeting()),
    h('p', { class: 'm-0 max-w-[420px] text-base leading-normal text-[#cfc9ff]' }, 'Open and preview your Word documents in one place, on this PC. Works offline.'),
    h('div', { class: 'absolute bottom-[34px] left-[34px] flex gap-2.5' }, create, open));
  el.insertAdjacentHTML('beforeend', HERO_ART);
  return el;
}

/** Fills `root` with the page for `view`: Home (banner, recent files, workspaces) or one of the file lists. */
export function renderDashboard(root: HTMLElement, view: DashboardView, recent: RecentEntry[], error: string, a: DashboardActions): void {
  const live = recent.filter((e) => !e.trashed);
  const newest = (list: RecentEntry[]): RecentEntry[] => [...list].sort((x, y) => y.openedAt - x.openedAt);
  const errorEl = (): Node[] => (error ? [h('p', { class: 'mt-3 text-red-600', role: 'alert' }, error)] : []);
  root.replaceChildren();

  if (view === 'home') {
    const first = newest(live).slice(0, 6);
    const newWorkspace = raw('button', { type: 'button', disabled: true, title: 'Workspaces are not available yet', class: 'flex min-h-[190px] flex-col items-center justify-center gap-2.5 rounded-[18px] border-2 border-dashed border-[#c9c5ea] bg-white font-semibold text-ink' },
      `<span class="text-accent">${ICON.plusLarge}</span><span>New workspace</span>`);
    root.append(
      hero(a), ...errorEl(),
      sectionHead('Recent files', linkButton('View all', () => a.go('all'))),
      first.length ? grid('grid grid-cols-6 gap-3.5', first, 'normal', a) : h('p', { class: 'py-6 text-muted' }, 'No recent files yet. Use “Open file” to open a Word document.'),
      sectionHead('Workspaces'),
      h('p', { class: '-mt-2.5 mb-4 text-[15px] text-muted' }, 'Keep the files of a project together.'),
      h('div', { class: 'grid grid-cols-3 gap-3.5' }, newWorkspace),
      raw('div', { class: 'dropzone mt-7 flex h-[54px] items-center justify-center gap-2 rounded-[14px] border-[1.5px] border-dashed border-[#c9c5ea] text-[15px] text-muted' },
        `${ICON.upload}<span>Drop files anywhere to open them</span>`),
    );
    return;
  }

  const titles = { all: 'All files', pinned: 'Pinned', trash: 'Trash' } as const;
  const empty = { all: 'No files yet. Open a Word document to see it here.', pinned: 'Nothing pinned. Pin a file from its card.', trash: 'Trash is empty.' } as const;
  const list = view === 'trash' ? recent.filter((e) => e.trashed) : view === 'pinned' ? live.filter((e) => e.pinned) : live;
  const extra = view === 'trash' && list.length ? [linkButton('Empty Trash', () => list.forEach((e) => a.remove(e.path)))] : [];
  root.append(
    sectionHead(titles[view], ...extra), ...errorEl(),
    list.length ? grid('grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-3.5', newest(list), view === 'trash' ? 'trash' : 'normal', a) : h('p', { class: 'py-6 text-muted' }, empty[view]),
  );
}
