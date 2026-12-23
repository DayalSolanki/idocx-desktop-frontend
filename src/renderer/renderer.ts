import './styles.css';
import type { OpenResult, RecentEntry, RecentPatch } from '../shared/types';
import { renderDashboard, type DashboardActions, type DashboardView } from './dashboard';
import { h, raw, toggle } from './lib/dom';
import { ICON } from './lib/icons';
import { viewerFor } from './registry';
import { Tabs } from './tabs';

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const dashboard = $('dashboard');
const panes = $('panes');
const topbar = $('topbar');

// ---- state: what is on screen, the history and the last error
let view: DashboardView | number = 'home';   // a view name, or the id of an open document
let recent: RecentEntry[] = [];
let errorMessage = '';

// ---- top bar: four fixed pills, then a chip for each open document
const navButton = (v: DashboardView): HTMLButtonElement => {
  const b = h('button', { type: 'button', class: 'pill' });
  b.addEventListener('click', () => go(v));
  return b;
};
const nav = { home: navButton('home'), all: navButton('all'), pinned: navButton('pinned'), trash: navButton('trash') };
const openSeparator = h('span', { class: 'mx-1 hidden h-[22px] w-px bg-line' });
const openLabel = h('span', { class: 'hidden text-sm text-muted' }, 'Open');
const chips = h('div', { class: 'flex min-w-0 gap-2 overflow-x-auto [scrollbar-width:none]' });
const closeAll = raw('button', { type: 'button', class: 'pill hidden' }, `${ICON.close}Close all`);
topbar.append(nav.home, nav.all, nav.pinned, nav.trash, openSeparator, openLabel, chips, closeAll);

const tabs = new Tabs(chips, panes, { select: (id) => go(id), close: (id) => closeTab(id) });

function renderNav(): void {
  const live = recent.filter((e) => !e.trashed);
  const count = (n: number): string => (n ? ` <span class="text-xs ${view === 'pinned' || view === 'trash' ? 'text-[#d9d2ff]' : 'text-muted'}">${n}</span>` : '');
  nav.home.innerHTML = `${ICON.home}Home`;
  nav.all.innerHTML = `${ICON.file}All files`;
  nav.pinned.innerHTML = `${ICON.pin}Pinned${count(live.filter((e) => e.pinned).length)}`;
  nav.trash.innerHTML = `${ICON.trash}Trash${count(recent.filter((e) => e.trashed).length)}`;
  for (const [name, el] of Object.entries(nav)) toggle(el, 'pill-active', view === name);
  for (const el of [openSeparator, openLabel, closeAll]) el.classList.toggle('hidden', tabs.docs.length === 0);
}

function showDashboard(): void {
  if (typeof view === 'number') return;
  renderDashboard(dashboard, view, recent, errorMessage, actions);
}

async function refresh(): Promise<void> {
  recent = await window.idocx.listRecent();
  renderNav();
  showDashboard();
}

function go(next: DashboardView | number): void {
  view = next;
  const isDoc = typeof next === 'number';
  dashboard.classList.toggle('hidden', isDoc);
  panes.classList.toggle('hidden', !isDoc);
  panes.classList.toggle('flex', isDoc);
  tabs.show(isDoc ? next : null);
  if (isDoc) renderNav(); else void refresh();
}

function closeTab(id: number): void {
  const i = tabs.remove(id);
  if (i < 0) return;
  if (view === id) go(tabs.docs[Math.min(i, tabs.docs.length - 1)]?.id ?? 'home'); else renderNav();
}

function fail(message: string): void {
  if (typeof view === 'number') { alert(message); return; }
  errorMessage = message;
  showDashboard();
}

async function open(request: Promise<OpenResult>): Promise<void> {
  errorMessage = '';
  const r = await request;
  if ('canceled' in r && r.canceled) return;
  if (!r.ok) { fail(r.message ?? 'The file could not be opened.'); if (r.missing) void refresh(); return; }
  const existing = tabs.find(r.path);
  if (existing) { go(existing.id); return; }
  try {
    const viewer = viewerFor(r.name);
    if (!viewer) throw new Error('no viewer');
    const tab = tabs.add(r, await viewer.render(r));
    go(tab.id);
  } catch (err) {
    console.warn('render failed:', err);
    fail('This Word file is corrupted, password-protected or not a valid Word document.');
  }
}

const afterChange = (p: Promise<void>): void => void p.then(refresh);
const actions: DashboardActions = {
  openFile: (path) => void open(window.idocx.openPath(path)),
  openDialog: () => void open(window.idocx.openDialog()),
  go,
  update: (path: string, patch: RecentPatch) => afterChange(window.idocx.updateRecent(path, patch)),
  remove: (path) => afterChange(window.idocx.removeRecent(path)),
};

closeAll.addEventListener('click', () => { tabs.clear(); go('home'); });

// ---- files dropped onto the window (the preload resolves their paths)
window.addEventListener('message', async (e: MessageEvent<{ type?: string; paths?: string[] }>) => {
  if (e.source !== window || e.data?.type !== 'idocx-drop') return;
  document.body.classList.remove('dragging');
  for (const p of e.data.paths ?? []) await open(window.idocx.openPath(p));
});
window.addEventListener('dragenter', () => document.body.classList.add('dragging'));
window.addEventListener('dragleave', (e) => { if (!e.relatedTarget) document.body.classList.remove('dragging'); });

void refresh();
