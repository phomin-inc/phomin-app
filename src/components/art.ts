// All drawings, as SVG text. To swap in your own, replace a string with the contents of an .svg file.
import type { Dish } from '@/data/home';
import type { Ride } from '@/state/pricing';

const rice = (n: number, cx: number, cy: number, rx: number, ry: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = i * 2.4;
    const r = Math.sqrt((i + 0.5) / n);
    return `<path transform="translate(${(cx + rx * r * Math.cos(a)).toFixed(1)} ${(cy + ry * r * Math.sin(a)).toFixed(1)}) rotate(${(i * 47) % 180})" d="M-3 0h6"/>`;
  }).join('');

const nigiri = (x: number, y: number, k: number, c: string) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-26" y="-6" width="52" height="22" rx="10" fill="#fff"/><path d="M-30 0q4-20 30-20t30 20q-30-9-60 0z" fill="${c}"/><path d="M-14 -6l7 -12M2 -9l6 -11" stroke="#ffd2bd" stroke-width="3"/></g>`;

const maki = (x: number, y: number, k: number, c: string) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-20 0v18a20 11 0 0 0 40 0V0z" fill="#12201b"/><ellipse cx="0" cy="0" rx="20" ry="11" fill="#12201b"/><ellipse cx="0" cy="0" rx="16.5" ry="8.5" fill="#fff"/><ellipse cx="0" cy="0" rx="7" ry="4" fill="${c}"/></g>`;

const NOODLES = '<g fill="none" stroke="#fff1cf" stroke-width="2.6" stroke-linecap="round"><path d="M18 29q8-8 16 0t16 0"/><path d="M22 34q8-7 16 0t14 0"/><path d="M24 24q7-6 14 0t10 0"/></g>';
const GRAINS = `<g stroke="#ffc48a" stroke-width="2.4" stroke-linecap="round">${rice(34, 44, 28, 32, 9)}</g>`;

export function plate(d: Dish) {
  if (d.kind === 'Sushi') {
    return `<svg viewBox="0 0 92 72"><rect x="4" y="42" width="84" height="12" rx="4" fill="#c98f5a"/><path d="M14 54h8v8h-8zM70 54h8v8h-8z" fill="#9b6638"/>${nigiri(27, 33, 0.72, d.top)}${maki(56, 27, 0.7, d.top)}${maki(74, 30, 0.62, '#8fce7e')}</svg>`;
  }
  return `<svg viewBox="0 0 92 72"><ellipse cx="46" cy="28" rx="42" ry="16" fill="#0d3426"/><ellipse cx="46" cy="28" rx="37" ry="12.5" fill="${d.broth}"/>${d.kind === 'Jollof' ? GRAINS : NOODLES}<circle cx="58" cy="25" r="7" fill="${d.top}"/><circle cx="67" cy="30" r="5" fill="${d.top}"/><path d="M48 21l7-4M70 22l5 3" stroke="#5da653" stroke-width="3" stroke-linecap="round"/><path d="M4 28c0 24 18 40 42 40s42-16 42-40c-4 12-20 17-42 17S8 40 4 28z" fill="#1c5a41"/></svg>`;
}

export const PUFF = (c: string) => `<svg viewBox="0 0 24 56"><path d="M12 52c-9-10 9-18 0-30s5-13 1-18" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/></svg>`;

const art = (body: string) => `<svg viewBox="0 0 352 246">${body}</svg>`;
type HeroParts = { back: string; stretch?: string; lift: string; front: string; travel: number; steam?: string };

export const HERO: Record<'pho' | 'jollof' | 'sushi', HeroParts> = {
  pho: {
    steam: '#a9e3a4',
    travel: 58,
    back: art(`<ellipse cx="176" cy="138" rx="128" ry="30" fill="#1f6a4b"/><ellipse cx="176" cy="139" rx="116" ry="23" fill="#c98544"/><g fill="none" stroke="#fff1cf" stroke-width="5" stroke-linecap="round"><path d="M84 141q15-12 30 0t30 0M206 146q14-11 28 0t28 0M104 152q15-10 30 0t30 0 30 0"/></g>`),
    stretch: art(`<g fill="none" stroke="#fff1cf" stroke-width="5" stroke-linecap="round">${[0, 1, 2, 3, 4, 5, 6].map((i) => { const x = 150 + i * 8; return `<path d="M${x} 54C${x - 7} 87 ${x + 8} 134 ${x + (i - 3) * 5} 146"/>`; }).join('')}</g>`),
    lift: art('<g stroke="#ff8fae" stroke-width="7" stroke-linecap="round"><path d="M142 116L330 60"/><path d="M144 105L326 40"/></g>'),
    front: art('<circle cx="240" cy="134" r="14" fill="#fff"/><circle cx="240" cy="134" r="7" fill="#ffb52e"/><ellipse cx="112" cy="130" rx="17" ry="8" fill="#b5524a"/><path d="M258 146l15-7M94 146l-11-6M212 128l9-7" stroke="#8fce7e" stroke-width="6" stroke-linecap="round"/><path d="M48 138c0 70 52 104 128 104s128-34 128-104c-10 27-60 38-128 38S58 165 48 138z" fill="#a9e3a4"/><path d="M92 200q14-11 28 0t28 0 28 0 28 0 28 0 28 0" fill="none" stroke="#0d3426" stroke-width="6" stroke-linecap="round"/>'),
  },
  jollof: {
    steam: '#ffc9a8',
    travel: 52,
    back: art(`<ellipse cx="176" cy="138" rx="128" ry="32" fill="#4d1208"/><path d="M62 140q20-42 114-42t114 42q-30 22-114 22T62 140z" fill="#e2602a"/><g stroke="#ffb877" stroke-width="4.5" stroke-linecap="round">${rice(150, 176, 132, 108, 24)}</g><g fill="#f6c453" stroke="#c9821f" stroke-width="3"><ellipse cx="104" cy="126" rx="19" ry="10" transform="rotate(-18 104 126)"/><ellipse cx="126" cy="138" rx="19" ry="10" transform="rotate(8 126 138)"/></g><g transform="rotate(24 246 122)"><path d="M262 118h30" stroke="#fff3dc" stroke-width="9" stroke-linecap="round"/><ellipse cx="240" cy="118" rx="30" ry="17" fill="#8a4a22"/><path d="M222 112q14-9 30-3" stroke="#c07a45" stroke-width="5" stroke-linecap="round" fill="none"/></g>`),
    lift: art(`<g transform="translate(184 118)"><path d="M20 0L136 -54" stroke="#ffe3b8" stroke-width="10" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="34" ry="12" fill="#ffe3b8"/><ellipse cx="0" cy="-5" rx="29" ry="11" fill="#e2602a"/><g stroke="#ffb877" stroke-width="4" stroke-linecap="round">${rice(26, 0, -7, 26, 7)}</g></g>`),
    front: art('<path d="M48 138c0 70 52 104 128 104s128-34 128-104c-10 27-60 38-128 38S58 165 48 138z" fill="#f6c453"/><path d="M78 190l18-14 18 14 18-14 18 14 18-14 18 14 18-14 18 14 18-14 18 14 18-14 18 14" fill="none" stroke="#7d2212" stroke-width="6" stroke-linejoin="round"/>'),
  },
  sushi: {
    travel: 54,
    back: art(`<circle cx="176" cy="116" r="96" fill="#6f2350"/><rect x="34" y="176" width="284" height="24" rx="8" fill="#d79a62"/><path d="M34 186h284" stroke="#b9783f" stroke-width="3"/><path d="M66 200h24v26H66zM262 200h24v26h-24z" fill="#9b6638"/>${nigiri(84, 160, 1.15, '#ff8a5c')}${nigiri(154, 160, 1.15, '#ff5f7d')}${maki(262, 154, 1.15, '#8fce7e')}${maki(296, 158, 0.95, '#ff8a5c')}<path d="M206 176c-3-14 24-16 24-2z" fill="#8fce7e"/>`),
    lift: art(`${maki(212, 128, 1.25, '#ff8a5c')}<g stroke="#ffd9a0" stroke-width="7" stroke-linecap="round"><path d="M184 140L332 82"/><path d="M190 122L324 62"/></g>`),
    front: '',
  },
};

const ride = (body: string) => `<svg viewBox="0 0 64 44" fill="none" stroke="#10291f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

export const RIDES: Record<Ride, string> = {
  Robot: ride('<path d="M44 14V4"/><circle cx="44" cy="4" r="2"/><path d="M10 14h40a5 5 0 0 1 5 5v14H5V19a5 5 0 0 1 5-5z"/><path d="M5 23h50M41 19h6"/><circle cx="14" cy="37" r="4"/><circle cx="30" cy="37" r="4"/><circle cx="46" cy="37" r="4"/>'),
  Scooter: ride('<circle cx="12" cy="35" r="5"/><circle cx="50" cy="35" r="5"/><path d="M17 35h22q2-10 8-12L43 7h-7M8 29h14"/>'),
  Biker: ride('<circle cx="13" cy="31" r="9"/><circle cx="49" cy="31" r="9"/><path d="M13 31l9-15h18l9 15M22 16l9 15 9-15M31 31H13M18 14h8M38 10h7"/>'),
  Car: ride('<path d="M5 33V23l8-3 7-10h20l9 10 8 3v10z"/><path d="M13 20h36M30 10v10"/><circle cx="17" cy="34" r="5" fill="#fff"/><circle cx="45" cy="34" r="5" fill="#fff"/>'),
  Optimal: ride('<path d="M8 36C8 20 28 34 28 20S50 22 50 9"/><circle cx="8" cy="36" r="3"/><path d="M43 14l7-7 7 7"/>'),
};
