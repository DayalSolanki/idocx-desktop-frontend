const svg = (body: string, size = 18): string =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="block">${body}</svg>`;

const BIN = '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10l1-14"/>';
const PLUS = '<path d="M12 5v14M5 12h14"/>';
const CLOSE = '<path d="M6 6l12 12M18 6L6 18"/>';

/** Static, trusted markup only. */
export const ICON = {
  home: svg('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>'),
  file: svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'),
  pin: svg('<path d="M12 17v5"/><path d="M9 3h6l-1 6 3 4H7l3-4z"/>', 16),
  trash: svg(BIN),
  trashSmall: svg(BIN, 16),
  close: svg(CLOSE, 14),
  closeLarge: svg(CLOSE, 16),
  plus: svg(PLUS),
  plusLarge: svg(PLUS, 26),
  folder: svg('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', 22),
  chevron: svg('<path d="M6 9l6 6 6-6"/>', 16),
  upload: svg('<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 20h16"/>', 16),
};

export const HERO_ART = `<svg class="pointer-events-none absolute top-0 right-0 h-full w-[55%]" viewBox="0 0 700 250" preserveAspectRatio="xMaxYMin meet" aria-hidden="true">
  <g transform="rotate(-8 80 120)"><path d="M10 30h120l60 60v150H10z" fill="#3b82f6"/><path d="M130 30l60 60h-60z" fill="#93b8ff"/>
    <rect x="45" y="105" width="90" height="12" rx="6" fill="#e8efff"/><rect x="45" y="135" width="90" height="12" rx="6" fill="#e8efff"/><rect x="45" y="165" width="60" height="12" rx="6" fill="#e8efff"/></g>
  <g transform="rotate(4 300 100)"><path d="M230 0h150v210H230z" fill="#16a561"/><path d="M380 0v30l-40-30z" fill="#7bd3a8"/>
    ${[0, 1, 2, 3, 4].map((r) => [0, 1, 2].map((c) => `<rect x="${245 + c * 44}" y="${22 + r * 36}" width="38" height="28" rx="4" fill="#4cc489"/>`).join('')).join('')}</g>
  <g transform="rotate(-4 470 170)"><path d="M385 80h150l60 60v150H385z" fill="#ff6f3c"/><path d="M535 80l60 60h-60z" fill="#ffb08f"/>
    <rect x="420" y="170" width="28" height="70" rx="4" fill="#ffe3d6"/><rect x="460" y="150" width="28" height="90" rx="4" fill="#ffe3d6"/><rect x="500" y="190" width="28" height="50" rx="4" fill="#ffe3d6"/></g>
  <g transform="rotate(10 640 60)"><path d="M570 -10h110l50 50v130H570z" fill="#8b5cf6"/><path d="M730 40l-50-50v50z" fill="#c4b0fb"/><path d="M590 160l35-50 25 30 20-25 40 45z" fill="#e8defd"/></g>
</svg>`;
