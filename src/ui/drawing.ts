
export const C = {
  sky: '#cfeaff',
  skyWarm: '#ffe2b8',
  night: '#2a2f86',
  hill: '#86c95f',
  hill2: '#5fae45',
  road: '#e9c88f',
  wood: '#8b5a2b',
  stone: '#d8ccb8',
  white: '#ffffff',
  gold: '#f2b705',
  red: '#c8102e',
  ink: '#14123a',
  skin: ['#7a4a2a', '#8d5524', '#a8693a', '#c68642'],
};

export interface PersonOpts {
  robe: string;
  skin?: string;
  scarf?: string;
  beard?: string;
  hair?: string;
  s?: number;
  flip?: boolean;
  /** Pose des bras. */
  arms?: 'down' | 'reach' | 'up' | 'carry' | 'give';
  sash?: string;
  staff?: boolean;
}

/** Personnage en tunique, debout, pieds en (x, y). Hauteur ≈ 44 × s. */
export function person(x: number, y: number, o: PersonOpts): string {
  const s = o.s ?? 1;
  const f = o.flip ? -1 : 1;
  const skin = o.skin ?? C.skin[1];
  // La main se dessine au bout du bras (dernier point du tracé, ex. « L9,-11 »).
  const arm = (d: string) => {
    const [hx, hy] = d.split(' ').pop()!.replace(/^[A-Z]/, '').split(',');
    return `<path d="${d}" fill="none" stroke="${o.robe}" stroke-width="5" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="2.6" fill="${skin}"/>`;
  };
  const arms = {
    down: arm('M-6,-24 L-9,-11') + arm('M6,-24 L9,-11'),
    reach: arm('M-6,-24 L-9,-11') + arm('M6,-24 L17,-18'),
    up: arm('M-6,-24 L-13,-37') + arm('M6,-24 L13,-37'),
    carry: arm('M-6,-24 L-8,-35') + arm('M6,-24 L8,-35'),
    give: arm('M-6,-24 L-8,-12') + arm('M6,-24 L18,-22'),
  }[o.arms ?? 'down'];
  return `<g transform="translate(${x} ${y}) scale(${s * f} ${s})">
    <ellipse cx="0" cy="0.5" rx="11" ry="2.5" fill="#000" opacity="0.15"/>
    <path d="M-10,0 L-6,-26 Q0,-30 6,-26 L10,0 Z" fill="${o.robe}"/>
    ${o.sash ? `<rect x="-7.5" y="-17" width="15" height="3" rx="1.5" fill="${o.sash}"/>` : ''}
    ${arms}
    <circle cx="0" cy="-32" r="6.5" fill="${skin}"/>
    ${o.hair ? `<path d="M-6.5,-33 Q0,-42 6.5,-33 Q3,-37 0,-37 Q-3,-37 -6.5,-33 Z" fill="${o.hair}"/>` : ''}
    ${o.scarf ? `<path d="M-8,-30 Q-8,-41 0,-41 Q8,-41 8,-30 L8,-23 L5,-24 L5,-32 Q0,-37 -5,-32 L-5,-24 L-8,-23 Z" fill="${o.scarf}"/>` : ''}
    ${o.beard ? `<path d="M-5,-30 Q0,-20 5,-30 Q0,-27 -5,-30 Z" fill="${o.beard}"/>` : ''}
    <circle cx="-2.4" cy="-33" r="1" fill="${C.ink}"/><circle cx="2.4" cy="-33" r="1" fill="${C.ink}"/>
    ${o.staff ? `<path d="M14,0 L14,-40 Q14,-48 8,-46" fill="none" stroke="${C.wood}" stroke-width="2.2" stroke-linecap="round"/>` : ''}
  </g>`;
}

/** Personnage allongé (le voyageur blessé). */
export function lying(x: number, y: number, robe: string, skin = C.skin[2]): string {
  return `<g transform="translate(${x} ${y})">
    <ellipse cx="0" cy="1" rx="22" ry="3" fill="#000" opacity="0.15"/>
    <path d="M-16,-6 Q0,-11 16,-6 L16,0 L-16,0 Z" fill="${robe}"/>
    <circle cx="-20" cy="-5" r="6" fill="${skin}"/>
    <path d="M-25,-8 L-15,-9" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
  </g>`;
}

export function sheep(x: number, y: number, s = 1, flip = false): string {
  const f = flip ? -1 : 1;
  return `<g transform="translate(${x} ${y}) scale(${s * f} ${s})">
    <ellipse cx="0" cy="0.5" rx="11" ry="2" fill="#000" opacity="0.13"/>
    <path d="M-6,0 L-6,-6 M5,0 L5,-6" stroke="${C.ink}" stroke-width="2"/>
    <g fill="#fff"><circle cx="-6" cy="-10" r="5"/><circle cx="0" cy="-12" r="6"/><circle cx="6" cy="-10" r="5"/><circle cx="0" cy="-7" r="5.5"/></g>
    <ellipse cx="11" cy="-11" rx="3.6" ry="4.2" fill="#3b3330"/>
    <circle cx="12" cy="-12" r="0.8" fill="#fff"/>
  </g>`;
}

export function donkey(x: number, y: number, s = 1, flip = false, rider?: string): string {
  const f = flip ? -1 : 1;
  return `<g transform="translate(${x} ${y}) scale(${s * f} ${s})">
    <ellipse cx="0" cy="0.5" rx="16" ry="2.5" fill="#000" opacity="0.13"/>
    <path d="M-10,0 L-10,-10 M-4,0 L-4,-10 M6,0 L6,-10 M11,0 L11,-10" stroke="#6d625a" stroke-width="2.6"/>
    <ellipse cx="0" cy="-14" rx="15" ry="7" fill="#9a8c82"/>
    <path d="M11,-17 L17,-27 L23,-24 L17,-13 Z" fill="#9a8c82"/>
    <ellipse cx="21" cy="-24" rx="4.5" ry="3.5" fill="#9a8c82"/>
    <path d="M17,-28 L15,-37 L19,-29 M20,-28 L21,-37 L22,-28" fill="#9a8c82" stroke="#9a8c82" stroke-width="2"/>
    <circle cx="22" cy="-25" r="0.9" fill="${C.ink}"/>
    <path d="M-15,-14 Q-19,-8 -17,-4" stroke="#6d625a" stroke-width="1.6" fill="none"/>
    <rect x="-8" y="-21" width="14" height="5" rx="2" fill="${C.red}"/>
    ${rider ? `<g transform="translate(-1 -22)"><path d="M-10,-2 Q0,-7 10,-2 L10,2 L-10,2 Z" fill="${rider}"/><circle cx="-12" cy="-2" r="5" fill="${C.skin[2]}"/></g>` : ''}
  </g>`;
}

export function hills(sky: string, a = C.hill, b = C.hill2): string {
  return `<rect width="200" height="140" fill="${sky}"/>
    <path d="M0,92 C40,70 80,84 120,74 C150,66 180,76 200,70 L200,140 L0,140 Z" fill="${a}"/>
    <path d="M0,112 C50,98 90,112 140,102 C170,96 190,104 200,100 L200,140 L0,140 Z" fill="${b}"/>`;
}

export const sun = (x: number, y: number, r = 12, color = '#ffd54a') =>
  `<circle cx="${x}" cy="${y}" r="${r * 1.8}" fill="${color}" opacity="0.25"/><circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;

export const tree = (x: number, y: number, s = 1, leaf = '#4f9e3c') =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2.5" y="-18" width="5" height="18" fill="${C.wood}"/><circle cx="0" cy="-24" r="11" fill="${leaf}"/><circle cx="-7" cy="-19" r="7" fill="${leaf}"/><circle cx="7" cy="-19" r="7" fill="${leaf}"/></g>`;

export const palm = (x: number, y: number, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0,0 Q3,-14 1,-30" stroke="#8b5a2b" stroke-width="4" fill="none"/><g fill="#3fa34d"><path d="M1,-30 Q-14,-34 -20,-24 Q-10,-30 1,-28Z"/><path d="M1,-30 Q16,-35 21,-24 Q10,-30 1,-28Z"/><path d="M1,-30 Q-6,-44 -16,-42 Q-6,-38 1,-29Z"/><path d="M1,-30 Q9,-44 18,-41 Q8,-38 1,-29Z"/></g></g>`;

export const house = (x: number, y: number, s = 1, door = '#2340ff') =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-16" y="-24" width="32" height="24" fill="#f7f4ee"/><rect x="-17" y="-27" width="34" height="4" fill="#e6dfd2"/><path d="M-4,0 L-4,-11 Q0,-16 4,-11 L4,0 Z" fill="${door}"/><rect x="7" y="-17" width="5" height="5" fill="#3a2f28"/><rect x="-12" y="-17" width="5" height="5" fill="#3a2f28"/></g>`;

export const heart = (x: number, y: number, s = 1, color = C.red) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0,6 C-12,-2 -10,-12 -4,-12 C-1,-12 0,-9 0,-8 C0,-9 1,-12 4,-12 C10,-12 12,-2 0,6 Z" fill="${color}"/>`;

export const coin = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="4" fill="${C.gold}" stroke="#b8860b" stroke-width="1"/>`;

export const bubble = (x: number, y: number, text: string) =>
  `<g transform="translate(${x} ${y})"><path d="M-12,-12 h24 a4,4 0 0 1 4,4 v10 a4,4 0 0 1 -4,4 h-14 l-6,6 l1,-6 h-5 a4,4 0 0 1 -4,-4 v-10 a4,4 0 0 1 4,-4 z" fill="#fff" stroke="${C.ink}" stroke-width="1.2"/><text x="0" y="0" font-size="12" font-weight="700" text-anchor="middle" fill="${C.red}" font-family="Georgia, serif">${text}</text></g>`;

export const notes = (x: number, y: number) =>
  `<g fill="${C.ink}" transform="translate(${x} ${y})"><path d="M0,0 L0,-12 L7,-14 L7,-3" stroke="${C.ink}" stroke-width="1.5" fill="none"/><circle cx="-1.6" cy="0" r="2.4"/><circle cx="5.4" cy="-3" r="2.4"/></g>`;

export const rays = (x: number, y: number, color = '#fff3c4') =>
  Array.from({ length: 9 }, (_, i) => {
    const a = (-Math.PI * (i + 1)) / 10;
    return `<path d="M${x},${y} L${x + Math.cos(a - 0.08) * 160},${y + Math.sin(a - 0.08) * 160} L${x + Math.cos(a + 0.08) * 160},${y + Math.sin(a + 0.08) * 160} Z" fill="${color}" opacity="0.35"/>`;
  }).join('');

/** Le berger porte la brebis sur ses épaules (Luc 15.5) : la brebis passe derrière la tête. */
export function sheepOnShoulders(x: number, y: number): string {
  const body = `<g transform="translate(${x - 1} ${y - 25}) rotate(-8)"><g fill="#fff"><circle cx="-11" cy="-6" r="6"/><circle cx="-4" cy="-8" r="7"/><circle cx="4" cy="-8" r="7"/><circle cx="11" cy="-6" r="6"/></g>
    <ellipse cx="17" cy="-8" rx="3.8" ry="4.4" fill="#3b3330"/><circle cx="18" cy="-9" r="0.8" fill="#fff"/>
    <path d="M-15,-2 L-17,4 M-11,-1 L-12,5 M10,-1 L12,5 M14,-2 L16,4" stroke="#14123a" stroke-width="2" stroke-linecap="round"/></g>`;
  // Les mains du berger tiennent les pattes de chaque côté.
  return body + person(x, y, { ...SHEPHERD, arms: 'carry', staff: false });
}

export const JESUS: PersonOpts = { robe: '#ffffff', sash: C.red, skin: C.skin[2], hair: '#3e2410', beard: '#3e2410' };
export const SAMARITAN: PersonOpts = { robe: '#00897b', sash: C.gold, skin: C.skin[1], hair: '#1b1b1b', beard: '#1b1b1b' };
export const SHEPHERD: PersonOpts = { robe: '#c0703a', sash: '#2340ff', skin: C.skin[0], scarf: '#e8d8b0', beard: '#2b1a10', staff: true };

export const NICODEME: PersonOpts = { robe: '#5e35b1', sash: C.gold, skin: C.skin[3], scarf: '#e8d8b0', beard: '#cfcfcf' };

/** Ciel de nuit étoilé, avec la lune. */
let skyId = 0;
export const nightSky = (top = '#141a5c', bottom = '#2e3a9a') => {
  // Un id unique par dessin : Chrome ignore un dégradé défini dans un écran caché (display: none).
  const id = `ns${skyId++}`;
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs><rect width="200" height="140" fill="url(#${id})"/>` +
    [[18, 14], [44, 30], [70, 10], [96, 26], [128, 12], [150, 34], [176, 18], [30, 50], [112, 44], [188, 50]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1 : 1.6}" fill="#fff8e1"/>`).join('');
};

export const moon = (x: number, y: number) =>
  `<circle cx="${x}" cy="${y}" r="16" fill="#c9d6ff" opacity="0.25"/><circle cx="${x}" cy="${y}" r="9" fill="#fff6d8"/>`;

/** Petite lanterne allumée, posée ou tenue à la main. */
export const lantern = (x: number, y: number, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="0" r="12" fill="#ffd54a" opacity="0.3"/><rect x="-3.5" y="-4.5" width="7" height="9" rx="1.5" fill="#ffe28a" stroke="${C.wood}" stroke-width="1.2"/><path d="M-2.5,-4.5 Q0,-9 2.5,-4.5" stroke="${C.wood}" stroke-width="1.2" fill="none"/></g>`;

/** Étoile de Noël à huit branches, la branche du bas allongée. */
export const noelStar = (x: number, y: number, s = 1) => {
  const pts = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
    let r = i % 2 ? 2.4 : i % 4 === 0 ? 13 : 7;
    if (i === 8) r = 22;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(' ');
  return `<g transform="translate(${x} ${y}) scale(${s})"><circle r="18" fill="#ffe28a" opacity="0.25"/><polygon points="${pts}" fill="#fff3c4" stroke="#ffc93c" stroke-width="1"/></g>`;
};

/** Toits plats de Jérusalem, la nuit, avec des fenêtres éclairées. */
export const nightRoofs = (lit = true) =>
  `<g fill="#2b2f7a"><rect x="0" y="78" width="46" height="62"/><rect x="40" y="92" width="38" height="48"/><rect x="128" y="84" width="40" height="56"/><rect x="160" y="70" width="40" height="70"/></g>` +
  (lit ? [[12, 92], [28, 104], [52, 104], [140, 98], [172, 84], [184, 100]].map(([x, y]) => `<rect x="${x}" y="${y}" width="6" height="7" fill="#ffc93c"/>`).join('') : '');
