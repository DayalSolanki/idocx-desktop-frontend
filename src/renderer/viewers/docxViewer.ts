import { renderAsync } from 'docx-preview';
import type { OpenedFile } from '../../shared/types';
import { h } from '../lib/dom';
import { sanitizeFragment, wireLinks } from '../lib/sanitize';

export const extensions = ['docx', 'docm', 'dotx'];

let renderCount = 0;

/**
 * Renders a Word file off-screen and returns sanitized content (generated <style> included).
 * Every render gets its own class prefix, so the styles of different documents never collide.
 * Macros are never touched: docx-preview only reads the XML parts.
 */
export async function renderDocx(data: Uint8Array): Promise<DocumentFragment> {
  const body = h('div');
  const styles = h('div');
  const buffer = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
  await renderAsync(buffer, body, styles, {
    className: `dx${++renderCount}`, inWrapper: true, breakPages: true, ignoreWidth: false, ignoreHeight: false,
    renderHeaders: true, renderFooters: true, renderFootnotes: true, renderEndnotes: true, useBase64URL: true,
  });
  return sanitizeFragment(styles.innerHTML + body.innerHTML);
}

/** The full preview of a Word file, ready to be shown in a tab. */
export async function render(file: OpenedFile): Promise<HTMLElement> {
  const page = h('div');
  page.append(await renderDocx(file.data));
  if (!page.querySelector('section, article, p, table')) throw new Error('empty render');
  wireLinks(page, (url) => void window.idocx.openExternal(url));
  return page;
}
