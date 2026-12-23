type Attrs = Record<string, string | boolean | undefined>;

/** Small element builder. `class` is the class list, other attributes are set as given. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: (Node | string)[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue;
    el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...children);
  return el;
}

/** An element whose content is trusted, static markup (icons). Never pass document content here. */
export function raw<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs, markup: string): HTMLElementTagNameMap[K] {
  const el = h(tag, attrs);
  el.innerHTML = markup;
  return el;
}

export const button = (cls: string, ...children: (Node | string)[]): HTMLButtonElement => h('button', { type: 'button', class: cls }, ...children);

export function toggle(el: Element, classes: string, on: boolean): void {
  for (const c of classes.split(' ')) el.classList.toggle(c, on);
}
