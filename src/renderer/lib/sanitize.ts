import DOMPurify from 'dompurify';

const CONFIG = {
  FORCE_BODY: true, // keep a leading <style>
  ADD_TAGS: ['style'],
  FORBID_TAGS: ['script', 'iframe', 'frame', 'object', 'embed', 'form', 'input', 'button', 'link', 'meta', 'base', 'svg', 'math'],
  FORBID_ATTR: ['srcdoc', 'formaction', 'target'],
};

/** All HTML that comes out of a document goes through here before it touches the visible DOM. */
export function sanitizeFragment(dirty: string): DocumentFragment {
  return DOMPurify.sanitize(dirty, { ...CONFIG, RETURN_DOM_FRAGMENT: true }) ?? document.createDocumentFragment();
}

/** Links in a document never navigate the app: https links go to the system browser, the rest are inert. */
export function wireLinks(root: HTMLElement, openExternal: (url: string) => void): void {
  root.addEventListener('click', (e) => {
    const a = (e.target as Element | null)?.closest('a');
    if (!a) return;
    e.preventDefault();
    const href = a.getAttribute('href') ?? '';
    if (/^https:\/\//i.test(href)) openExternal(href);
  });
}
