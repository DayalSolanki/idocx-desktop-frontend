import type { OpenedFile } from '../shared/types';
import { h, raw, toggle } from './lib/dom';
import { ICON } from './lib/icons';

export interface DocTab { id: number; path: string; name: string; chip: HTMLElement; pane: HTMLElement }

/** The open documents: one chip in the top bar and one pane (the preview) each. */
export class Tabs {
  readonly docs: DocTab[] = [];
  private nextId = 1;

  constructor(
    private readonly chips: HTMLElement,
    private readonly panes: HTMLElement,
    private readonly on: { select(id: number): void; close(id: number): void },
  ) {}

  find(path: string): DocTab | undefined { return this.docs.find((d) => d.path === path); }

  add(file: OpenedFile, page: HTMLElement): DocTab {
    const id = this.nextId++;
    const pane = h('div', { class: 'hidden flex-1 overflow-auto bg-[#6b7280]' }, page);
    const close = raw('button', { type: 'button', class: 'flex p-0.5 text-muted hover:text-ink', title: 'Close' }, ICON.close);
    close.addEventListener('click', (e) => { e.stopPropagation(); this.on.close(id); });
    const chip = h('div', { class: 'chip', title: file.path }, h('span', { class: 'badge' }, 'W'), h('span', { class: 'truncate' }, file.name), close);
    chip.addEventListener('click', () => this.on.select(id));
    chip.addEventListener('auxclick', (e) => { if (e.button === 1) this.on.close(id); });
    this.chips.append(chip);
    this.panes.append(pane);
    const tab: DocTab = { id, path: file.path, name: file.name, chip, pane };
    this.docs.push(tab);
    return tab;
  }

  /** Removes a tab and returns where it was, or -1. */
  remove(id: number): number {
    const i = this.docs.findIndex((d) => d.id === id);
    if (i < 0) return -1;
    const [d] = this.docs.splice(i, 1);
    d?.chip.remove();
    d?.pane.remove();
    return i;
  }

  clear(): void { for (const d of this.docs.splice(0)) { d.chip.remove(); d.pane.remove(); } }

  /** Shows one document's pane (or none) and marks its chip. */
  show(active: number | null): void {
    for (const d of this.docs) {
      d.pane.classList.toggle('hidden', d.id !== active);
      toggle(d.chip, 'chip-active', d.id === active);
    }
  }
}
