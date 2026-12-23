import {
  C, person, sheep, donkey, hills, sun, tree, palm, house, heart, bubble, notes, rays, JESUS, SHEPHERD, NICODEME, nightSky, moon, lantern, noelStar, type PersonOpts,
} from './drawing';


const MARY: PersonOpts = { robe: '#2b6fe0', skin: C.skin[2], scarf: '#ffffff' };
const JOSEPH: PersonOpts = { robe: '#a0522d', sash: C.gold, skin: C.skin[1], hair: '#3e2410', beard: '#3e2410' };
const MAGES: PersonOpts[] = [
  { robe: '#c8102e', sash: C.gold, skin: C.skin[3], hair: '#e8e8e8', beard: '#e8e8e8' },
  { robe: '#0f9d58', sash: C.gold, skin: '#4a2c1a', hair: '#1b1b1b' },
  { robe: '#7c4dff', sash: C.gold, skin: C.skin[1], hair: '#1b1b1b', beard: '#1b1b1b' },
];
const HEROD: PersonOpts = { robe: '#8a0b1f', sash: C.gold, skin: C.skin[3], hair: '#1b1b1b', beard: '#1b1b1b' };
const SIMEON: PersonOpts = { robe: '#0b7285', sash: '#ffffff', skin: C.skin[1], hair: '#f4f4f4', beard: '#f4f4f4' };
const ANNE: PersonOpts = { robe: '#7c3aed', skin: C.skin[0], scarf: '#ffd54a' };
const PIERRE: PersonOpts = { robe: '#ff7a1a', skin: C.skin[1], hair: '#3e2410', beard: '#3e2410' };
const JOSHUA: PersonOpts = { robe: '#c8102e', sash: C.gold, skin: C.skin[1], hair: '#1b1b1b', beard: '#1b1b1b' };
const CROWD: PersonOpts[] = [
  { robe: '#2b6fe0', skin: C.skin[0], hair: '#1b1b1b' },
  { robe: '#0f9d58', skin: C.skin[2], scarf: '#ffd54a' },
  { robe: '#ff7a1a', skin: C.skin[1], hair: '#3e2410', beard: '#3e2410' },
  { robe: '#7c3aed', skin: C.skin[0], scarf: '#ffffff' },
  { robe: '#d6336c', skin: C.skin[3], hair: '#1b1b1b' },
  { robe: '#0b7285', skin: C.skin[1], hair: '#1b1b1b', beard: '#1b1b1b' },
];

const at = (x: number, y: number, s: number, flip: boolean | undefined, inner: string) =>
  `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${inner}</g>`;

const head = (x: number, y: number, o: PersonOpts, eyes = 'open') => `<g transform="translate(${x} ${y})"><circle r="6.500" fill="${o.skin}"/>
  ${o.hair ? `<path d="M-6.500,-1 Q0,-10 6.500,-1 Q3,-5 0,-5 Q-3,-5 -6.500,-1 Z" fill="${o.hair}"/>` : ''}
  ${o.scarf ? `<path d="M-8,2 Q-8,-9 0,-9 Q8,-9 8,2 L8,9 L5,8 L5,0 Q0,-5 -5,0 L-5,8 L-8,9 Z" fill="${o.scarf}"/>` : ''}
  ${o.beard ? `<path d="M-5,2 Q0,12 5,2 Q0,5 -5,2 Z" fill="${o.beard}"/>` : ''}
  ${eyes === 'open' ? `<circle cx="-2.400" cy="-1" r="1" fill="${C.ink}"/><circle cx="2.400" cy="-1" r="1" fill="${C.ink}"/>` : `<path d="M-3.800,-1 q1.400,1.300 2.800,0 M1,-1 q1.400,1.300 2.800,0" stroke="${C.ink}" stroke-width="1" fill="none" stroke-linecap="round"/>`}</g>`;

const limb = (d: string, color: string, skin?: string) => {
  const [hx, hy] = d.split(' ').pop()!.replace(/^[A-Z]/, '').split(',');
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="2.700" fill="${skin}"/>`;
};

const kneel = (x: number, y: number, o: PersonOpts, hands: 'join' | 'give' | 'up' = 'join') =>
  at(x, y, o.s ?? 1, o.flip, `<ellipse cx="2" cy="0.500" rx="15" ry="2.500" fill="#000" opacity="0.15"/>
    <path d="M-13,0 Q-14,-8 -7,-11 L-6,-21 Q0,-26 6,-21 L8,-9 Q16,-8 17,0 Z" fill="${o.robe}"/>
    ${o.sash ? `<rect x="-7" y="-14" width="14.500" height="3" rx="1.500" fill="${o.sash}"/>` : ''}
    ${limb({ join: 'M3,-18 L10,-14 L11,-21', give: 'M3,-18 L16,-17', up: 'M3,-19 L13,-31' }[hands], o.robe, o.skin)}
    ${hands === 'up' ? limb('M-3,-19 L-11,-31', o.robe, o.skin) : ''}${head(0, -27, o, hands === 'join' ? 'closed' : 'open')}`);

const sit = (x: number, y: number, o: PersonOpts, arms = 'M2,-26 L12,-17') =>
  at(x, y, o.s ?? 1, o.flip, `<rect x="-13" y="-13" width="20" height="13" rx="2" fill="${C.wood}"/>
    ${`<path d="M14,-11 L15,-2" stroke="${o.skin}" stroke-width="4" stroke-linecap="round"/><path d="M15,-1.500 h5" stroke="${o.skin}" stroke-width="4" stroke-linecap="round"/>`}
    <path d="M-10,-11 L-7,-30 Q-1,-35 5,-30 L7,-19 L16,-17 Q19,-12 17,-8 L10,-10 Z" fill="${o.robe}"/>
    ${arms.split('|').map((d) => limb(d, o.robe, o.skin)).join('')}${head(-1, -36, o)}`);

const rider = (x: number, y: number, o: PersonOpts) =>
  at(x, y, o.s ?? 1, o.flip, `<path d="M-9,0 L-6,-17 Q0,-22 6,-17 L10,-2 Q0,4 -9,0 Z" fill="${o.robe}"/>${limb('M3,-14 L12,-9', o.robe, o.skin)}${head(0, -23, o)}`);

const baby = (x: number, y: number, s = 1) =>
  at(x, y, s, false, `<ellipse cx="3" cy="0" rx="10" ry="5" fill="#fff"/><path d="M0,-4.600 L4,4.800 M5,-4.800 L9,3.800" stroke="#cfd6f0" stroke-width="1.200"/><circle cx="-7" cy="-1.500" r="4.500" fill="${C.skin[2]}"/><path d="M-11.400,-2.500 Q-8,-8 -3,-4 Q-7,-5 -11.400,-2.500 Z" fill="#3e2410"/><path d="M-9,-1 q1,0.900 2,0" stroke="${C.ink}" stroke-width="0.800" fill="none"/>`);

const glow = (x: number, y: number, r: number, color = '#ffe28a') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="0.28"/><circle cx="${x}" cy="${y}" r="${r * 0.68}" fill="${color}" opacity="0.42"/>`;

const crib = (x: number, y: number, s = 1) =>
  at(x, y, s, false, `<path d="M-13,0 L-6,-10 M13,0 L6,-10" stroke="#5d3a1a" stroke-width="3" stroke-linecap="round"/><path d="M-18,-16 L18,-16 L13,-6 L-13,-6 Z" fill="${C.wood}"/><path d="M-17,-15 L-13,-21 L-9,-16 L-4,-22 L0,-16 L5,-22 L9,-16 L14,-21 L17,-15 Z" fill="#ffc93c"/>`);

const manger = (x: number, y: number, s = 1) => glow(x, y - 16 * s, 26 * s) + crib(x, y, s) + baby(x, y - 18 * s, s);

const carrying = (x: number, y: number, o: PersonOpts) => {
  const s = o.s ?? 1;
  return person(x, y, { ...o, arms: 'down' }) + baby(x + 3 * s, y - 17 * s, s * 0.82) + at(x, y, s, o.flip, `<path d="M-7,-15 Q1,-9 10,-14" stroke="${o.robe}" stroke-width="4.500" fill="none" stroke-linecap="round"/>`);
};

function angel(x: number, y: number, s = 1, arms: PersonOpts['arms'] = 'reach', flip = false): string {
  const wing = (k: number) => `<path transform="scale(${k} 1)" d="M4,-23 Q20,-50 35,-37 Q34,-28 29,-26 Q31,-19 24,-18 Q24,-11 16,-11 Q9,-11 5,-15 Z" fill="#fff" stroke="#ffc93c" stroke-width="1.400"/>`;
  return glow(x, y - 24 * s, 40 * s) + at(x, y, s, false, wing(1) + wing(-1)) +
    person(x, y, { robe: '#fff3c4', sash: C.gold, skin: C.skin[1], hair: '#3e2410', s, arms, flip }) +
    at(x, y, s, false, '<ellipse cx="0" cy="-43" rx="7" ry="2.200" fill="none" stroke="#ffc93c" stroke-width="1.800"/>');
}

const crown = (x: number, y: number, s = 1) =>
  at(x, y, s, false, `<path d="M-6.500,0 L-8,-8 L-3.500,-4 L0,-10 L3.500,-4 L8,-8 L6.500,0 Z" fill="${C.gold}" stroke="#b8860b" stroke-width="0.700"/><circle cy="-3" r="1.200" fill="${C.red}"/>`);

const dove = (x: number, y: number, s = 1, flip = false) =>
  at(x, y, s, flip, `<g fill="#fff"><path d="M0,0 Q-7,-15 -18,-13 Q-14,-4 -6,2 Z"/><path d="M-3,-1 Q4,-8 12,-3 L18,-2 L13,1 Q9,8 -2,7 Q-9,7 -15,12 Q-13,3 -3,-1 Z"/><path d="M2,-1 Q3,-15 15,-17 Q14,-6 7,2 Z" fill="#e6ecff"/></g><circle cx="11.500" cy="-2" r="0.900" fill="${C.ink}"/><path d="M15,-3 L19,-1.600 L15,0 Z" fill="${C.gold}"/>`);

const bird = (x: number, y: number, s = 1, flip = false) =>
  at(x, y, s, flip, `<path d="M-13,1 Q-8,-6 0,-6 Q4,-7 5,-12 Q7,-17 12,-15 Q16,-13 14,-7 Q12,4 0,5 Q-7,5 -13,1 Z" fill="#fff"/><path d="M-9,-1 Q-2,-6 5,-1 Q-1,3 -9,-1 Z" fill="#d5dcf5"/><circle cx="11" cy="-11.500" r="1" fill="${C.ink}"/><path d="M14.500,-12 L19,-10.500 L14.500,-9.500 Z" fill="${C.gold}"/>`);

const room = (wall: string, floor: string) => `<rect width="200" height="140" fill="${wall}"/><rect y="112" width="200" height="28" fill="${floor}"/><rect y="110" width="200" height="4" fill="#000" opacity="0.18"/>`;

const windowAt = (x: number, y: number, sky = '#8fd0ff', extra = '') =>
  at(x, y, 1, false, `<path d="M-13,16 V-6 Q0,-22 13,-6 V16 Z" fill="${sky}" stroke="#fff" stroke-width="3"/>${extra}`);

const column = (x: number, top: number, bottom: number, color = '#fff6dc') =>
  `<rect x="${x - 7}" y="${top}" width="14" height="${bottom - top}" fill="${color}"/><path d="M${x - 3},${top + 6} V${bottom - 5} M${x + 3},${top + 6} V${bottom - 5}" stroke="#d9c79a" stroke-width="1.400"/><rect x="${x - 10}" y="${top}" width="20" height="5" fill="${C.gold}"/><rect x="${x - 10}" y="${bottom - 5}" width="20" height="5" fill="${C.gold}"/>`;

const temple = (x: number, y: number, s = 1) =>
  at(x, y, s, false, `<rect x="-46" y="-6" width="92" height="6" fill="#e0cfa3"/><rect x="-42" y="-12" width="84" height="6" fill="#efe2c0"/><rect x="-38" y="-52" width="76" height="40" fill="#e9c97a"/><path d="M-9,-12 V-34 Q0,-44 9,-34 V-12 Z" fill="#5b2a0a"/>${[-32, -19, 19, 32].map((c) => `<rect x="${c - 4}" y="-52" width="8" height="40" fill="#fff6dc"/>`).join('')}<rect x="-44" y="-58" width="88" height="7" fill="${C.gold}"/><path d="M-44,-58 L0,-78 L44,-58 Z" fill="#fff6dc"/>`);

function camel(x: number, y: number, s: number, o: PersonOpts): string {
  return at(x, y, s, false, `<ellipse cx="2" cy="0.500" rx="22" ry="2.600" fill="#000" opacity="0.18"/>
    <path d="M-13,0 L-12,-20 M-7,0 L-8,-20 M10,0 L10,-20 M15,0 L14,-20" stroke="#a86f33" stroke-width="3.400" stroke-linecap="round"/>
    <path d="M-19,-23 Q-19,-32 -9,-32 Q0,-47 9,-32 Q19,-32 20,-26 Q20,-16 8,-16 L-10,-16 Q-19,-16 -19,-23 Z" fill="#d9a25c"/>
    <path d="M15,-24 Q27,-24 27,-44" stroke="#d9a25c" stroke-width="6.500" fill="none" stroke-linecap="round"/><ellipse cx="32" cy="-47" rx="7.500" ry="4.200" fill="#d9a25c"/><circle cx="32" cy="-48.500" r="1" fill="${C.ink}"/>
    <path d="M-9,-36 H9 L11,-23 H-11 Z" fill="#fff3c4"/><path d="M-10,-28 H10" stroke="${C.red}" stroke-width="2.400"/>`) +
    rider(x, y - 38 * s, { ...o, s: s * 0.95 }) + crown(x, y - 66 * s, s * 0.8);
}

const fire = (x: number, y: number, s = 1) =>
  glow(x, y - 6 * s, 24 * s, '#ff9f3c') + at(x, y, s, false, `<path d="M-10,1 L10,-3 M-10,-3 L10,1" stroke="#5d3a1a" stroke-width="3.500" stroke-linecap="round"/><path d="M0,-22 Q11,-10 7,-3 Q0,2 -7,-3 Q-10,-10 0,-22 Z" fill="#ff7a1a"/><path d="M0,-13 Q6,-7 3,-3 Q0,0 -3,-3 Q-6,-7 0,-13 Z" fill="#ffd54a"/>`);

const jar = (x: number, y: number, s = 1, color = '#c9773a') =>
  at(x, y, s, false, `<path d="M-4,-17 H4 L3,-13 Q10,-9 8,-3 Q6,0 0,0 Q-6,0 -8,-3 Q-10,-9 -3,-13 Z" fill="${color}"/><path d="M-7.500,-7 Q0,-4 7.500,-7" stroke="#ffe2b8" stroke-width="1.600" fill="none"/>`);

const basin = (x: number, y: number, s = 1) =>
  at(x, y, s, false, `<path d="M-16,-9 H16 Q14,0 8,0 H-8 Q-14,0 -16,-9 Z" fill="${C.gold}"/><ellipse cx="0" cy="-9" rx="16" ry="4" fill="#5bc0ff"/><path d="M-9,-9 q3,-2 6,0 t6,0" stroke="#fff" stroke-width="1.200" fill="none"/>`);

const stable = (x: number, y: number, s = 1) =>
  at(x, y, s, false, `<rect x="-48" y="-46" width="96" height="46" fill="#3e2410"/><path d="M-48,0 V-46 M48,0 V-46" stroke="#a9672f" stroke-width="6"/><path d="M-60,-40 L0,-74 L60,-40" stroke="${C.gold}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-48,-46 L0,-72 L48,-46 Z" fill="#5d3a1a"/>`);

export const mage = (x: number, y: number, s: number, i: number) => camel(x, y, s, MAGES[i]);

export const creche = (x: number, y: number, s: number) =>
  at(x, y, s, false, stable(0, 0) + kneel(-26, 0, MARY) + kneel(26, 0, { ...JOSEPH, flip: true }) + manger(0, 0, 0.8) + sheep(-62, 4, 0.9) + sheep(64, 5, 0.8, true));

const dunes = (a: string, b: string) => `<path d="M0,100 Q50,76 104,96 Q150,110 200,86 V140 H0 Z" fill="${a}"/><path d="M0,120 Q60,102 120,118 Q160,126 200,112 V140 H0 Z" fill="${b}"/>`;

const dream = (x: number, y: number, r: number, inner: string, tail = -1) =>
  `<circle cx="${x + tail * r * 0.9}" cy="${y + r * 1.02}" r="${r * 0.14}" fill="#fff"/><circle cx="${x + tail * r * 0.66}" cy="${y + r * 0.88}" r="${r * 0.2}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>${inner}`;

const sparkles = (pts: number[][], color = '#ffd54a') =>
  pts.map(([x, y, s = 1]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0,-6 Q1,-1 6,0 Q1,1 0,6 Q-1,1 -6,0 Q-1,-1 0,-6 Z" fill="${color}"/>`).join('');

const leper = (x: number, y: number, o: PersonOpts) =>
  person(x, y, { ...o, robe: '#a99a86', skin: C.skin[2], arms: o.arms ?? 'up' }) + at(x, y, o.s ?? 1, o.flip, '<path d="M-6,-35 L6,-33 M-6,-20 L6,-17 M-7,-12 L8,-9" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>');

const childPraying = (x: number, y: number, o: { top: string; sleeve: string; legs: string; skin: string; s: number; flip?: boolean }) =>
  at(x, y, o.s, o.flip, `<ellipse cx="-3" cy="0.500" rx="20" ry="2" fill="#000" opacity="0.15"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M6,-3.500 H-13 L-17,-8" stroke="${o.skin}" stroke-width="6"/><path d="M-3,-17 L6,-5" stroke="${o.legs}" stroke-width="10"/>
    <path d="M-3,-18 L-1,-31" stroke="${o.top}" stroke-width="13"/><path d="M0,-30 L6,-21 L14,-27" stroke="${o.sleeve}" stroke-width="5"/><path d="M14,-27 L16,-35" stroke="${o.skin}" stroke-width="5"/></g>
    <g transform="rotate(14 0 -34)"><circle cx="3" cy="-44" r="8.500" fill="${o.skin}"/><path d="M11,-45 L13.500,-41.500 L10.500,-41 Z" fill="${o.skin}"/><path d="M-4,-38 Q-9,-46 -3,-51 Q4,-56 11,-49 Q5,-49 2,-46 Q-1,-43 -4,-38 Z" fill="#1b1b1b"/>
    <path d="M5.500,-44 q2,1.800 4,0 M7,-39.500 q1.800,1 3,-0.300" fill="none" stroke="#1b1b3a" stroke-width="1.400" stroke-linecap="round"/></g>`);

const beam = (x: number, w: number, color = '#ffe28a', opacity = 0.5) => `<path d="M${x - w * 0.3},0 H${x + w * 0.3} L${x + w},140 H${x - w} Z" fill="${color}" opacity="${opacity}"/>`;

const table = (y: number) => `<rect x="14" y="${y}" width="172" height="9" rx="3" fill="#a9672f"/><rect x="14" y="${y + 9}" width="172" height="16" fill="#fff"/><path d="M14,${y + 16} H186" stroke="${C.red}" stroke-width="2.400"/>`;

const loaf = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="5" fill="#d98a3d"/><path d="M${x - 4},${y - 3} l2,4 M${x + 1},${y - 4} l2,4" stroke="#ffe2b8" stroke-width="1.400"/>`;

const cup = (x: number, y: number) => `<path d="M${x - 4},${y - 9} H${x + 4} Q${x + 4},${y - 3} ${x},${y - 3} Q${x - 4},${y - 3} ${x - 4},${y - 9} Z M${x - 0.8},${y - 3} H${x + 0.8} V${y} H${x - 0.8} Z M${x - 3},${y} H${x + 3} V${y + 1.4} H${x - 3} Z" fill="${C.gold}"/>`;

const covenant = (x: number, y: number, s = 1) =>
  person(x - 26 * s, y, { robe: '#ffffff', sash: '#2b3dd8', skin: C.skin[1], beard: '#1b1b1b', hair: '#1b1b1b', s, arms: 'reach' }) +
  person(x + 26 * s, y, { robe: '#ffffff', sash: '#2b3dd8', skin: C.skin[2], beard: '#3e2410', hair: '#3e2410', s, arms: 'reach', flip: true }) +
  glow(x, y - 24 * s, 24 * s) +
  at(x, y, s, false, `<rect x="-28" y="-18" width="56" height="2.600" rx="1.300" fill="#b8860b"/><rect x="-13" y="-30" width="26" height="15" rx="1.500" fill="${C.gold}"/><path d="M-13,-25 H13" stroke="#fff3c4" stroke-width="1.400"/><path d="M-11,-31 Q-10,-40 -1,-36 L-3,-31 Z M11,-31 Q10,-40 1,-36 L3,-31 Z" fill="#ffd54a"/>`);

const stonePile = (x: number, y: number, s = 1) =>
  at(x, y, s, false, [[-24, 0], [-8, 1], [8, 0], [24, 1], [-17, -11], [-1, -12], [15, -11], [-9, -22], [7, -22], [-2, -32], [31, -8], [-31, -8]].map(([a, b], i) => `<ellipse cx="${a}" cy="${b - 5}" rx="9.500" ry="6.500" fill="${['#8791b0', '#a4adca', '#6f7a9e'][i % 3]}"/><path d="M${a - 5},${b - 8} q4,-3 8,-1" stroke="#fff" stroke-width="1.200" fill="none" opacity="0.7"/>`).join(''));

const medal = (color: string, inner: string) => `<circle cx="70" cy="70" r="70" fill="${color}"/>${inner}`;

const palm2 = (x: number, y: number, a: number, flip: number, skin: string, s = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${a}) scale(${flip * s} ${s})" fill="${skin}"><rect x="-13" y="-7" width="26" height="34" rx="11"/><rect x="-13" y="-29" width="5.800" height="30" rx="2.900"/><rect x="-6.200" y="-34" width="5.800" height="34" rx="2.900"/><rect x="0.500" y="-33" width="5.800" height="34" rx="2.900"/><rect x="7.200" y="-27" width="5.800" height="30" rx="2.900"/><rect x="-24" y="-4" width="6.500" height="24" rx="3.200" transform="rotate(-38 -20 8)"/></g>`;

const VIOLET = room('#4b2a9b', '#2b1566');

export const noelScenes: Record<string, () => string> = {
  'marie-maison': () =>
    hills('#7cc4ff') + sun(178, 22) + house(30, 104, 1.6, '#ff7a1a') + tree(112, 98, 0.9, '#2f8f4e') +
    person(78, 132, { ...MARY, s: 1.5, arms: 'down' }) + jar(97, 132, 1.3) +
    `<g fill="${C.wood}"><rect x="150" y="108" width="46" height="6" rx="1"/><path d="M156,114 L152,132 H157 L161,114 Z M190,114 L194,132 H189 L185,114 Z"/></g><rect x="156" y="102" width="34" height="6" fill="#e0a868"/>` +
    person(136, 132, { ...JOSEPH, s: 1.5, arms: 'reach' }),
  'marie-ange': () =>
    VIOLET + windowAt(168, 44, '#8fd0ff', '<circle cx="4" cy="-2" r="4" fill="#ffd54a"/>') + beam(58, 46) +
    angel(58, 126, 1.55, 'reach') + person(146, 132, { ...MARY, s: 1.4, arms: 'up', flip: true }) + jar(178, 130, 1.1),
  'marie-annonce': () =>
    VIOLET + glow(104, 46, 46) + `<circle cx="104" cy="46" r="29" fill="#fff"/>` + baby(103, 52, 1.7) + crown(91, 42, 0.95) +
    angel(38, 130, 1.25, 'reach') + kneel(162, 132, { ...MARY, s: 1.45, flip: true }, 'give'),
  'marie-question': () =>
    VIOLET + beam(56, 40) + windowAt(174, 40, '#8fd0ff') + dove(56, 52, 1.5) + sparkles([[30, 34], [86, 30, 0.8], [36, 86, 0.7]]) +
    person(122, 134, { ...MARY, s: 1.75, arms: 'reach', flip: true }) + bubble(158, 66, '?'),
  'marie-oui': () =>
    VIOLET + `<g transform="scale(1 -1)">${rays(100, 0, '#ffd54a')}</g>` + beam(100, 62) + sparkles([[36, 40], [164, 44], [150, 80, 0.7], [48, 84, 0.7]]) +
    kneel(98, 134, { ...MARY, s: 2 }, 'up') + heart(100, 28, 1.7),

  'beth-ordre': () =>
    hills('#8fd0ff', '#e6bf7c', '#d09d55') + sun(24, 22) + house(170, 100, 1.4, '#2b3dd8') +
    `<rect x="40" y="116" width="46" height="14" fill="#c4b08a"/>` +
    person(62, 118, { robe: '#aeb6cc', sash: '#6b3412', skin: C.skin[3], s: 1.35, arms: 'reach' }) +
    `<path d="M52,86 Q46,104 48,116 L60,116 L58,84 Z" fill="${C.red}"/><path d="M52,74 Q53,63 62,63 Q71,63 71,74 L67,73 Q62,69 56,73 Z" fill="${C.gold}"/><path d="M54,64 Q62,53 70,64 L68,66 Q62,60 56,66 Z" fill="${C.red}"/>` +
    `<path d="M84,84 h16 v34 h-16 Z" fill="#fff6dc"/><path d="M87,92 h10 M87,98 h10 M87,104 h10 M87,110 h7" stroke="${C.ink}" stroke-width="1.400"/><rect x="82" y="81" width="20" height="5" rx="2.500" fill="#d9a24e"/>` +
    person(126, 134, { ...CROWD[1], s: 1.2, flip: true }) + person(150, 132, { ...CROWD[2], s: 1.3, flip: true }) + person(176, 134, { ...CROWD[3], s: 1.2, flip: true }),
  'beth-route': () =>
    `<rect width="200" height="140" fill="#ff9f5a"/><rect width="200" height="56" fill="#ff7a5a" opacity="0.5"/>` + sun(34, 78, 15, '#ffe28a') + dunes('#b0602c', '#8a4420') +
    `<path d="M0,132 C60,122 120,130 160,108 C176,98 178,92 186,88" stroke="#ffd9a0" stroke-width="13" fill="none" stroke-linecap="round"/>` +
    house(180, 88, 0.5, '#2b3dd8') + house(166, 92, 0.4, '#c8102e') + house(193, 92, 0.4, '#ff7a1a') +
    donkey(82, 130, 1.45) + rider(82, 100, { ...MARY, s: 1.3 }) + person(134, 132, { ...JOSEPH, s: 1.45, arms: 'reach', staff: true }),
  'beth-porte': () =>
    nightSky('#0b1240', '#2a3a8a') + `<rect y="118" width="200" height="22" fill="#3a2a6b"/>` +
    `<rect x="112" y="26" width="80" height="94" fill="#e8c48a"/><rect x="108" y="20" width="88" height="9" fill="#c79a58"/><rect x="122" y="42" width="15" height="17" fill="#ffd54a"/><path d="M136,120 V74 Q152,56 168,74 V120 Z" fill="#5b2a0a"/>` +
    person(152, 121, { robe: '#0b7285', sash: C.gold, skin: C.skin[3], hair: '#3e2410', beard: '#3e2410', s: 1.05, arms: 'up' }) +
    `<circle cx="180" cy="50" r="15" fill="#fff"/><path d="M171,54 V45 M171,52 H189 V56 M171,50 h4 q6,-3 14,1" stroke="${C.ink}" stroke-width="2.400" fill="none"/><path d="M169,61 L191,39" stroke="${C.red}" stroke-width="4" stroke-linecap="round"/>` +
    person(92, 133, { ...JOSEPH, s: 1.4, arms: 'reach' }) + person(42, 133, { ...MARY, s: 1.35 }) + lantern(68, 104, 1.3),
  'beth-etable': () =>
    nightSky('#0b1240', '#2a3a8a') + noelStar(132, 22, 1) + `<path d="M0,122 Q100,110 200,120 V140 H0 Z" fill="#1f5a38"/>` +
    stable(134, 128, 0.98) + donkey(150, 126, 1.05, true) + sheep(112, 128, 1) + lantern(134, 78, 1.1) +
    person(60, 134, { ...JOSEPH, s: 1.4, arms: 'reach' }) + lantern(86, 108, 1.4) + person(26, 134, { ...MARY, s: 1.35 }),
  'beth-naissance': () =>
    nightSky('#0b1240', '#2a3a8a') + noelStar(100, 20, 1.2) + `<path d="M100,14 L54,140 H146 Z" fill="#ffe28a" opacity="0.25"/><path d="M0,124 Q100,114 200,124 V140 H0 Z" fill="#1f5a38"/>` +
    manger(100, 134, 1.7) + kneel(46, 134, { ...MARY, s: 1.6 }) + kneel(156, 134, { ...JOSEPH, s: 1.6, flip: true }),

  'berg-nuit': () =>
    nightSky() + moon(166, 26) + `<path d="M0,96 Q60,76 120,94 Q160,104 200,88 V140 H0 Z" fill="#23663f"/><path d="M0,118 Q80,104 200,116 V140 H0 Z" fill="#174a2d"/>` +
    sheep(132, 104, 0.9) + sheep(158, 112, 1, true) + sheep(184, 104, 0.8, true) + sheep(146, 130, 1.2) + sheep(178, 132, 1.1, true) +
    fire(94, 130, 1.15) + person(42, 132, { ...SHEPHERD, s: 1.45 }) + kneel(70, 134, { robe: '#0b7285', skin: C.skin[0], hair: '#1b1b1b', s: 1.05 }, 'give'),
  'berg-ange': () =>
    nightSky('#1b2a86', '#5b3fd0') + beam(100, 90, '#fff3c4', 0.75) + angel(100, 90, 1.5, 'up') +
    `<path d="M0,122 Q100,110 200,122 V140 H0 Z" fill="#23663f"/>` +
    person(34, 136, { ...SHEPHERD, s: 1.25, arms: 'up', staff: false }) + person(166, 136, { robe: '#0b7285', skin: C.skin[0], hair: '#1b1b1b', s: 1.2, arms: 'up', flip: true }) + sheep(68, 136, 1) + sheep(132, 136, 1, true),
  'berg-nouvelle': () =>
    nightSky('#1b2a86', '#5b3fd0') + beam(50, 56, '#fff3c4', 0.6) + angel(50, 104, 1.5, 'reach') +
    `<path d="M0,124 Q100,112 200,124 V140 H0 Z" fill="#23663f"/>` + dream(142, 50, 36, manger(142, 74, 1.45), 1) +
    person(104, 138, { ...SHEPHERD, s: 0.95, staff: false, flip: true, arms: 'up' }) + sheep(28, 138, 0.9) + sheep(182, 138, 0.9, true),
  'berg-choeur': () =>
    nightSky('#2b1a86', '#7c3aed') + beam(100, 120, '#ffe28a', 0.45) +
    angel(38, 62, 0.95, 'up') + angel(162, 62, 0.95, 'up', true) + angel(70, 86, 1.05, 'up') + angel(130, 86, 1.05, 'up', true) + angel(100, 58, 1.15, 'up') + notes(18, 92) + notes(180, 92) +
    `<path d="M0,122 Q100,112 200,122 V140 H0 Z" fill="#23663f"/>` + person(56, 139, { ...SHEPHERD, s: 0.85, staff: false, arms: 'up' }) + person(100, 139, { ...CROWD[0], s: 0.85, arms: 'up' }) + person(144, 139, { ...CROWD[4], s: 0.85, arms: 'up', flip: true }) + sheep(78, 139, 0.7) + sheep(122, 139, 0.7, true),
  'berg-creche': () =>
    nightSky('#0b1240', '#2a3a8a') + noelStar(120, 18, 1) + `<path d="M0,120 Q100,110 200,120 V140 H0 Z" fill="#1f5a38"/>` + stable(122, 126, 1.05) +
    manger(122, 134, 1.35) + person(158, 128, { ...MARY, s: 1.15, flip: true }) +
    kneel(66, 135, { ...SHEPHERD, staff: false, s: 1.4 }, 'join') + kneel(28, 135, { robe: '#0b7285', skin: C.skin[0], hair: '#1b1b1b', s: 1.2 }, 'up') + sheep(184, 136, 1.05, true),

  'mage-etoile': () =>
    nightSky('#0b1240', '#3b2a9b') + noelStar(156, 34, 1.9) + dunes('#c98a3c', '#a86a26') + palm(182, 118, 1.2) +
    MAGES.map((o, i) => person(34 + i * 40, 134, { ...o, s: 1.45, arms: i === 1 ? 'up' : 'reach' }) + crown(34 + i * 40, 79, 1.2)).join(''),
  'mage-herode': () =>
    room('#6b1030', '#3a0718') + column(20, 10, 116) + column(180, 10, 116) +
    `<path d="M120,122 V44 Q142,18 164,44 V122 Z" fill="${C.gold}"/><path d="M126,122 V48 Q142,28 158,48 V122 Z" fill="#8a4b16"/>` +
    person(142, 126, { ...HEROD, robe: '#5b2bd0', s: 1.6 }) + crown(142, 66, 1.3) + `<path d="M135,72 L141,75 M149,72 L143,75" stroke="${C.ink}" stroke-width="2" stroke-linecap="round"/>` +
    person(56, 134, { ...MAGES[0], s: 1.35, arms: 'reach' }) + crown(56, 83, 1.1) + person(90, 136, { ...MAGES[1], s: 1.25 }) + crown(90, 89, 1.05) + noelStar(74, 30, 0.8),
  'mage-ruse': () =>
    room('#6b1030', '#3a0718') + column(186, 10, 116) + glow(62, 70, 60, '#ff4f5b') +
    person(62, 138, { ...HEROD, robe: '#5b2bd0', s: 2.1, arms: 'reach' }) + crown(62, 59, 1.7) + `<path d="M53,66 L60,70 M71,66 L64,70" stroke="${C.ink}" stroke-width="2.600" stroke-linecap="round"/>` +
    at(106, 78, 1, false, `<path d="M0,18 V44" stroke="${C.gold}" stroke-width="3.500" stroke-linecap="round"/><path d="M-17,-14 Q0,-22 17,-14 Q20,14 0,22 Q-20,14 -17,-14 Z" fill="#fff"/><path d="M-12,-4 q5,-5 10,0 M2,-4 q5,-5 10,0" stroke="${C.ink}" stroke-width="2.400" fill="none" stroke-linecap="round"/><path d="M-10,6 Q0,15 10,6" stroke="${C.red}" stroke-width="3" fill="none" stroke-linecap="round"/>`) +
    person(152, 134, { ...MAGES[2], s: 1.2, flip: true }) + crown(152, 89, 1),
  'mage-route': () =>
    nightSky('#0b1240', '#3b2a9b') + noelStar(168, 26, 1.6) + `<path d="M168,36 L146,112 H190 Z" fill="#ffe28a" opacity="0.35"/>` + dunes('#c98a3c', '#a86a26') + house(168, 108, 0.9, '#ff7a1a') +
    camel(30, 122, 0.95, MAGES[0]) + camel(74, 132, 1.02, MAGES[1]) + camel(122, 136, 1.02, MAGES[2]),
  'mage-cadeaux': () =>
    nightSky('#0b1240', '#3b2a9b') + noelStar(156, 20, 1.1) + `<path d="M156,24 L118,140 H194 Z" fill="#ffe28a" opacity="0.3"/><path d="M0,122 Q100,112 200,122 V140 H0 Z" fill="#1f5a38"/>` +
    glow(158, 100, 34) + carrying(158, 134, { ...MARY, s: 1.6, flip: false }) +
    kneel(106, 135, { ...MAGES[0], s: 1.35 }, 'give') + crown(106, 88, 1.1) + `<rect x="123" y="102" width="13" height="9" rx="1.500" fill="${C.gold}"/><path d="M123,106 H136" stroke="#b8860b" stroke-width="1.400"/>` +
    kneel(62, 135, { ...MAGES[1], s: 1.35 }, 'give') + crown(62, 88, 1.1) + `<path d="M77,106 H91 Q89,114 84,114 Q79,114 77,106 Z" fill="${C.gold}"/><path d="M84,104 q-4,-4 0,-8 q4,-4 0,-8" stroke="#fff" stroke-width="1.800" fill="none"/>` +
    kneel(20, 135, { ...MAGES[2], s: 1.35 }, 'give') + crown(20, 88, 1.1) + jar(43, 113, 0.8, '#7c3aed'),

  'temple-route': () =>
    hills('#7cc4ff', '#e6bf7c', '#d09d55') + sun(24, 22) + temple(140, 114, 1.2) +
    carrying(38, 134, { ...MARY, s: 1.5 }) + person(78, 134, { ...JOSEPH, s: 1.5, staff: true }),
  'temple-colombes': () =>
    hills('#7cc4ff', '#efe2c0', '#e0cfa3') + column(20, 0, 116) + column(180, 0, 116) +
    carrying(140, 134, { ...MARY, s: 1.55 }) + person(66, 134, { ...JOSEPH, s: 1.6, arms: 'reach' }) +
    `<path d="M84,106 Q99,74 114,106" stroke="#6b3412" stroke-width="3" fill="none"/>` + bird(90, 102, 0.85) + bird(108, 102, 0.85, true) + `<path d="M82,104 H116 L111,120 H87 Z" fill="#d9a24e"/><path d="M84,109 H114 M86,115 H112" stroke="#8a4b16" stroke-width="1.600"/>`,
  'temple-simeon': () =>
    room('#d9a441', '#9a6a1e') + column(18, 0, 116) + column(182, 0, 116) + beam(74, 46, '#fff6dc', 0.7) +
    person(74, 134, { ...SIMEON, s: 1.8, arms: 'reach', staff: false }) + `<path d="M50,134 V74" stroke="${C.wood}" stroke-width="4" stroke-linecap="round"/>` +
    dream(140, 52, 30, baby(139, 54, 1.8)),
  'temple-bras': () =>
    room('#d9a441', '#9a6a1e') + column(14, 0, 116) + column(186, 0, 116) + rays(100, 74, '#fff6dc') + glow(100, 62, 46, '#fff6dc') +
    person(42, 134, { ...MARY, s: 1.3, arms: 'reach' }) + person(160, 134, { ...JOSEPH, s: 1.35, flip: true }) +
    person(100, 136, { ...SIMEON, s: 1.8, arms: 'carry' }) + baby(99, 58, 1.7),
  'temple-anne': () =>
    room('#d9a441', '#9a6a1e') + column(14, 0, 116) + column(186, 0, 116) + glow(100, 70, 50, '#fff6dc') +
    person(100, 134, { ...ANNE, s: 1.75, arms: 'up' }) + heart(60, 46, 1.3) + heart(142, 42, 1.3) + heart(100, 24, 1) +
    person(34, 136, { ...CROWD[0], s: 1.2, arms: 'reach' }) + person(58, 138, { ...CROWD[4], s: 1, arms: 'reach' }) + person(168, 136, { ...CROWD[2], s: 1.2, arms: 'reach', flip: true }) + person(142, 138, { ...CROWD[1], s: 1, arms: 'reach', flip: true }),

  'nico-parfum': () =>
    `<rect width="200" height="140" fill="#5b2f8f"/><rect width="200" height="90" fill="#ff8f6b" opacity="0.55"/>` + sun(30, 74, 13, '#ffd54a') +
    `<path d="M96,122 V66 Q146,14 196,66 V122 Z" fill="#8791b0"/><path d="M126,122 V84 Q146,64 166,84 V122 Z" fill="${C.ink}"/><circle cx="184" cy="102" r="20" fill="#b9c1da"/><circle cx="184" cy="102" r="13" fill="none" stroke="#8791b0" stroke-width="2.400"/>` +
    `<path d="M0,120 Q100,110 200,120 V140 H0 Z" fill="#1f5a38"/>` +
    person(70, 134, { ...NICODEME, s: 1.6, arms: 'reach' }) + jar(102, 112, 1.5, C.gold) + sparkles([[102, 76, 0.8], [116, 88, 0.6]], '#fff') +
    [[18, 134], [34, 130], [128, 134]].map(([x, y]) => `<path d="M${x},${y} V${y - 14}" stroke="#7ee08a" stroke-width="2"/><path d="M${x},${y - 12} Q${x - 8},${y - 24} ${x},${y - 25} Q${x + 8},${y - 24} ${x},${y - 12} Z" fill="#fff"/>`).join(''),

  'prier-matin': () =>
    `<rect width="200" height="140" fill="#1b2a86"/><rect y="50" width="200" height="90" fill="#7c3aed" opacity="0.6"/><rect y="78" width="200" height="62" fill="#ff7a5a" opacity="0.8"/>` + sparkles([[26, 20, 0.7], [70, 14, 0.5], [120, 24, 0.6], [178, 16, 0.7]], '#fff') + sun(158, 100, 15) +
    `<path d="M0,110 Q80,84 200,110 V140 H0 Z" fill="#2b1566"/>` + kneel(84, 122, { ...JESUS, s: 2 }),
  'prier-demande': () =>
    hills('#7cc4ff') + sun(24, 22) + tree(184, 104, 1.3, '#2f8f4e') +
    person(54, 134, { ...JESUS, s: 1.6, arms: 'reach' }) + person(108, 134, { ...PIERRE, s: 1.45, flip: true, arms: 'reach' }) + person(142, 136, { ...CROWD[0], s: 1.3, flip: true }) + person(172, 136, { ...CROWD[5], s: 1.3, flip: true }) +
    `<path d="M104,8 h48 a9,9 0 0 1 9,9 v34 a9,9 0 0 1 -9,9 h-32 l-10,12 l1,-12 h-7 a9,9 0 0 1 -9,-9 v-34 a9,9 0 0 1 9,-9 Z" fill="#fff"/>` + childPraying(125, 57, { top: '#d6336c', sleeve: '#a81f4f', legs: '#2b3dd8', skin: C.skin[1], s: 0.86 }) + `<path d="M152,16 C149,12 144,16 152,23 C160,16 155,12 152,16 Z" fill="${C.red}"/>`,
  'prier-chambre': () =>
    room('#2b3dd8', '#1b2478') + windowAt(100, 46, '#0b1240', '<circle cx="-4" cy="-3" r="1.500" fill="#fff"/><circle cx="5" cy="4" r="1.500" fill="#fff"/><circle cx="4" cy="-8" r="3.600" fill="#ffd54a"/>') +
    `<path d="M152,112 V38 H188 V112 Z" fill="${C.red}"/><path d="M158,46 H182 V72 H158 Z M158,80 H182 V106 H158 Z" fill="#e53950"/><circle cx="158" cy="76" r="2.600" fill="#ffd54a"/>` +
    `<rect x="4" y="96" width="62" height="24" rx="4" fill="${C.wood}"/><rect x="4" y="88" width="62" height="16" rx="6" fill="#ff7a1a"/><rect x="6" y="82" width="20" height="12" rx="5" fill="#fff"/>` +
    glow(104, 104, 42) + childPraying(98, 132, { top: '#0f9d58', sleeve: '#0a6b3c', legs: '#ffd54a', skin: C.skin[0], s: 1.2, flip: true }) + heart(126, 72, 1),
  'prier-pere': () =>
    `<rect width="200" height="140" fill="#2b7bff"/>` + Array.from({ length: 11 }, (_, i) => `<path d="M100,-6 L${-30 + i * 26 - 7},140 L${-30 + i * 26 + 7},140 Z" fill="#fff3c4" opacity="0.4"/>`).join('') + glow(100, 0, 62, '#fff3c4') +
    [[34, 62], [166, 62], [58, 28], [142, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="#fff"/>`).join('') + loaf(34, 63) + heart(166, 64, 1.1) + house(58, 38, 0.72, '#ff7a1a') + `<path d="M142,16 Q152,29 142,37 Q132,29 142,16 Z" fill="#1c7ed6"/>` +
    `<path d="M0,124 Q100,112 200,124 V140 H0 Z" fill="#23803f"/>` + person(100, 134, { robe: '#ff7a1a', skin: C.skin[0], hair: '#1b1b1b', s: 1.6, arms: 'up' }) + person(62, 136, { robe: C.red, skin: C.skin[2], scarf: '#ffd54a', s: 1.15, arms: 'up' }) + person(138, 136, { robe: '#ffffff', skin: C.skin[1], hair: '#3e2410', s: 1.15, arms: 'up', flip: true }),
  'prier-porte': () =>
    nightSky('#0b1240', '#3b2a9b') + `<rect y="118" width="200" height="22" fill="#2b1566"/>` + glow(140, 76, 62) +
    `<rect x="104" y="18" width="72" height="104" rx="4" fill="#e0a868"/><rect x="112" y="26" width="56" height="96" fill="#ffd54a"/><path d="M112,122 L84,140 H190 L168,122 Z" fill="#ffd54a" opacity="0.6"/><path d="M168,26 L192,34 V132 L168,122 Z" fill="${C.red}"/><circle cx="174" cy="80" r="2.600" fill="#ffd54a"/>` + heart(140, 74, 2) +
    person(72, 134, { robe: '#0f9d58', skin: C.skin[1], hair: '#1b1b1b', s: 1.6, arms: 'reach' }) + `<path d="M98,92 l8,-5 M99,102 h9 M98,112 l8,4" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>`,

  'pieds-table': () =>
    room('#7a2f12', '#4a1a08') + windowAt(30, 38, '#0b1240', '<circle cx="3" cy="-3" r="4" fill="#ffd54a"/>') + windowAt(170, 38, '#0b1240', '<circle cx="-3" cy="2" r="1.500" fill="#fff"/>') + lantern(100, 20, 1.6) + glow(100, 66, 44) +
    person(34, 118, { ...CROWD[0], s: 1.35 }) + person(66, 118, { ...PIERRE, s: 1.35 }) + person(134, 118, { ...CROWD[5], s: 1.35 }) + person(166, 118, { ...CROWD[4], s: 1.35 }) + person(100, 116, { ...JESUS, s: 1.6, arms: 'reach' }) +
    table(100) + loaf(82, 98) + loaf(140, 98) + cup(112, 98) + cup(52, 98),
  'pieds-bassine': () =>
    room('#7a2f12', '#4a1a08') + lantern(28, 34, 1.8) + glow(100, 90, 54) +
    kneel(62, 134, { ...JESUS, s: 1.75 }, 'give') + `<path d="M50,110 L75,112 L72,126 L52,124 Z" fill="#8fd0ff"/>` + sit(146, 130, { ...PIERRE, s: 1.6, flip: true }) + basin(108, 136, 1.35),
  'pieds-pierre': () =>
    room('#7a2f12', '#4a1a08') + lantern(28, 34, 1.8) +
    kneel(52, 134, { ...JESUS, s: 1.65 }, 'give') + basin(94, 136, 1.2) + sit(150, 130, { ...PIERRE, s: 1.65, flip: true }, 'M2,-27 L14,-36|M-4,-27 L-13,-39') +
    `<circle cx="112" cy="38" r="18" fill="#fff"/><path d="M104,30 L120,46 M120,30 L104,46" stroke="${C.red}" stroke-width="5.500" stroke-linecap="round"/>`,
  'pieds-reponse': () =>
    room('#7a2f12', '#4a1a08') + lantern(28, 34, 1.8) + glow(104, 88, 60) +
    kneel(62, 134, { ...JESUS, s: 1.75 }, 'give') + sit(146, 130, { ...PIERRE, s: 1.6, flip: true }) + basin(108, 136, 1.35) + heart(104, 46, 2.1) + sparkles([[78, 60, 0.7], [132, 40, 0.7]]),
  'pieds-exemple': () =>
    room('#7a2f12', '#4a1a08') + glow(100, 60, 54) + person(100, 104, { ...JESUS, s: 1.55, arms: 'up' }) +
    kneel(30, 134, { ...CROWD[0], s: 1.15 }, 'give') + basin(56, 135, 0.9) + sit(80, 132, { ...CROWD[4], s: 1.05, flip: true }) +
    kneel(170, 134, { ...CROWD[5], s: 1.15, flip: true }, 'give') + basin(144, 135, 0.9) + sit(120, 132, { ...PIERRE, s: 1.05 }) + heart(46, 78, 1) + heart(154, 78, 1),

  'lepre-route': () =>
    hills('#7cc4ff', '#e6bf7c', '#d09d55') + sun(176, 20) + `<path d="M0,132 C60,120 120,124 200,104" stroke="#ffe2b8" stroke-width="16" fill="none"/>` + house(18, 100, 1, '#2b3dd8') +
    person(62, 134, { ...JESUS, s: 1.5, arms: 'reach' }) + person(30, 136, { ...PIERRE, s: 1.3 }) +
    [[128, 98], [142, 102], [156, 98], [170, 102], [184, 98], [120, 114], [136, 118], [152, 114], [168, 118], [186, 114]].map(([x, y], i) => leper(x, y, { robe: '', s: 0.72, arms: i % 3 ? 'reach' : 'up', flip: true })).join(''),
  'lepre-appel': () =>
    hills('#7cc4ff', '#e6bf7c', '#d09d55') + sun(24, 20) +
    person(44, 134, { ...JESUS, s: 1.7, arms: 'reach' }) + leper(112, 134, { robe: '', s: 1.35, flip: true }) + leper(144, 128, { robe: '', s: 1.25, flip: true, arms: 'reach' }) + leper(174, 135, { robe: '', s: 1.35, flip: true }) + bubble(120, 54, '!'),
  'lepre-guerison': () =>
    hills('#7cc4ff') + sun(176, 22) + `<path d="M0,128 C60,120 120,126 200,112" stroke="#ffe2b8" stroke-width="18" fill="none"/>` +
    [CROWD[0], CROWD[2], CROWD[5], CROWD[4]].map((o, i) => person(32 + i * 44, 134 - (i % 2) * 4, { ...o, s: 1.4, arms: i % 2 ? 'up' : 'reach' })).join('') + sparkles([[20, 62], [56, 50, 0.8], [82, 66], [112, 44, 0.9], [138, 62], [176, 56, 0.9], [98, 92, 0.6], [150, 96, 0.6]]) +
    `<path d="M60,136 q6,-4 12,0 t12,0 M148,137 q6,-4 12,0" stroke="#fff" stroke-width="2.600" fill="none"/>`,
  'lepre-retour': () =>
    hills('#7cc4ff') + sun(100, 20) +
    [[132, 92], [142, 95], [152, 92], [162, 95], [172, 92], [182, 95], [137, 104], [157, 104], [177, 104]].map(([x, y], i) => person(x, y, { ...CROWD[i % 6], s: 0.62 })).join('') +
    `<path d="M142,56 H176 M168,49 L176,56 L168,63" stroke="${C.ink}" stroke-width="2.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
    person(42, 134, { ...JESUS, s: 1.65, arms: 'reach' }) + kneel(98, 135, { ...CROWD[0], s: 1.6, flip: true }, 'up') + sparkles([[74, 62, 0.8], [124, 70, 0.8]]),
  'lepre-merci': () =>
    hills('#7cc4ff') + sun(24, 20) +
    `<g opacity="0.55">${Array.from({ length: 9 }, (_, i) => at(116 + (i % 5) * 18 + (i > 4 ? 9 : 0), i > 4 ? 112 : 98, 0.72, false, '<path d="M-10,0 L-6,-26 Q0,-30 6,-26 L10,0 Z M0,-39 a6.500,6.500 0 1 1 -0.100,0 Z" fill="#fff" stroke="#14123a" stroke-width="1.800" stroke-dasharray="3 3"/>')).join('')}</g>` +
    person(48, 134, { ...JESUS, s: 1.7, arms: 'reach' }) + person(94, 134, { ...CROWD[0], s: 1.55, flip: true, arms: 'reach' }) + heart(72, 46, 2),

  'jos-adieu': () =>
    `<rect width="200" height="140" fill="#ff8f4a"/><rect width="200" height="60" fill="#d6336c" opacity="0.45"/>` + sun(158, 62, 16, '#ffe28a') + `<path d="M84,112 L140,40 L200,96 V140 H84 Z" fill="#7a2f6b"/><path d="M0,116 Q90,100 200,114 V140 H0 Z" fill="#a8562a"/>` +
    [[116, 120], [134, 124], [152, 120], [170, 124], [188, 120]].map(([x, y], i) => person(x, y, { ...CROWD[i], s: 0.95, flip: true })).join('') +
    [[106, 136], [126, 138], [146, 136], [166, 138], [186, 136]].map(([x, y], i) => person(x, y, { ...CROWD[(i + 3) % 6], s: 0.95, flip: true })).join('') +
    person(50, 134, { ...JOSHUA, s: 1.8, arms: 'reach' }) + `<path d="M81,134 V56 Q81,44 71,46" stroke="${C.wood}" stroke-width="4.500" fill="none" stroke-linecap="round"/>`,
  'jos-promesse': () =>
    nightSky('#1b2a86', '#7c3aed') + beam(100, 70, '#ffe28a', 0.65) + glow(100, 0, 52, '#fff3c4') + `<path d="M0,118 Q100,102 200,118 V140 H0 Z" fill="#4a1a6b"/>` +
    person(100, 132, { ...JOSHUA, s: 2, arms: 'up' }) + sparkles([[44, 46], [156, 50], [60, 86, 0.7], [142, 90, 0.7]]) + heart(100, 26, 1.4),
  'jos-demain': () =>
    `<rect width="200" height="140" fill="#ffb35a"/>` + sun(172, 34, 14) + `<path d="M0,74 Q100,58 200,72 V140 H0 Z" fill="#2f8f4e"/><path d="M60,140 C90,116 110,96 200,82 V140 Z" fill="#1c7ed6"/><path d="M104,124 q8,-5 16,0 t16,0 M140,108 q8,-5 16,0 t16,0 M150,130 q8,-5 16,0 t16,0" stroke="#fff" stroke-width="2.400" fill="none" stroke-linecap="round"/>` +
    `<path d="M66,112 Q84,96 102,112 L100,120 H68 Z" fill="#8791b0"/>` + person(84, 108, { ...JOSHUA, s: 1.4, arms: 'up' }) +
    person(16, 128, { ...CROWD[1], s: 1.1 }) + person(38, 124, { ...CROWD[5], s: 1.1 }) + person(28, 138, { ...CROWD[4], s: 1.05 }) + person(52, 137, { ...CROWD[0], s: 1.05 }),
  'jos-jourdain': () =>
    `<rect width="200" height="140" fill="#ffd27a"/>` + sun(176, 22) + `<path d="M0,96 H200 V140 H0 Z" fill="#e6bf7c"/><path d="M0,140 V22 Q16,6 26,24 Q40,8 48,30 Q56,44 50,72 Q46,108 54,140 Z" fill="#1c7ed6"/><path d="M6,40 q8,-7 16,0 t16,0 M8,66 q8,-7 16,0 t16,0 M6,94 q8,-7 16,0 t16,0 M8,120 q8,-7 16,0 t16,0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    [[120, 100], [138, 103], [156, 100], [174, 103], [190, 100]].map(([x, y], i) => person(x, y, { ...CROWD[i], s: 0.8 })).join('') + covenant(106, 134, 1.35) + person(178, 135, { ...JOSHUA, s: 1.4, arms: 'up', flip: true }),
  'jos-pierres': () =>
    hills('#7cc4ff') + sun(26, 22) + `<path d="M0,124 Q60,116 120,126 T200,122 V140 H0 Z" fill="#1c7ed6"/><path d="M0,140 V128 Q100,118 200,134 V140 Z" fill="#e6bf7c"/>` + stonePile(76, 130, 1.45) +
    person(172, 134, { ...JOSHUA, s: 1.55, flip: true, arms: 'reach' }) + person(140, 137, { robe: '#ffd54a', skin: C.skin[0], hair: '#1b1b1b', s: 0.95, flip: true, arms: 'reach' }) + bubble(140, 72, '?'),

  'trait-oui': () => medal('#dfe6ff', palm2(70, 80, 0, 1, C.skin[1], 1.45) + heart(70, 98, 1.9)),
  'trait-humilite': () => medal('#1b2a86', noelStar(70, 30, 1.2) + glow(70, 84, 46) + crib(70, 122, 2.1) + crown(70, 88, 2.6)),
  'trait-joie': () => medal('#ff7a1a', `<path d="M70,22 C96,22 100,48 101,74 C101,88 110,92 114,98 H26 C30,92 39,88 39,74 C40,48 44,22 70,22 Z" fill="#ffd54a"/><circle cx="70" cy="106" r="11" fill="${C.gold}"/><circle cx="70" cy="18" r="6" fill="none" stroke="#fff3c4" stroke-width="4"/><path d="M70,26 L46,14 V38 Z M70,26 L94,14 V38 Z" fill="${C.red}"/><circle cx="58" cy="62" r="4" fill="${C.ink}"/><circle cx="82" cy="62" r="4" fill="${C.ink}"/><path d="M54,74 Q70,92 86,74" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>` + notes(20, 66) + notes(114, 60)),
  'trait-roi': () => medal('#5b2bd0', `<circle cx="70" cy="88" r="40" fill="#2b7bff"/><path d="M62,54 Q78,50 88,58 L92,70 L104,78 Q96,88 90,92 Q90,108 78,122 Q68,116 68,102 Q66,92 58,88 Q46,86 46,74 Q50,60 62,54 Z" fill="#3fae45"/><path d="M34,100 Q42,98 44,106 Q44,116 40,114 Q34,108 34,100 Z" fill="#3fae45"/>` + crown(70, 50, 3.4)),
  'trait-consacre': () => medal('#0f7a43', rays(70, 58, '#ffd54a') + `<circle cx="70" cy="50" r="26" fill="#ffe28a" opacity="0.6"/>` + heart(70, 56, 2.5) + palm2(40, 104, -14, 1, C.skin[1], 1.05) + palm2(100, 104, 14, -1, C.skin[1], 1.05)),
  'trait-priere': () => medal('#0b7285', glow(70, 60, 54) + `<path d="M22,140 L30,92 Q70,68 110,92 L118,140 Z" fill="#ffd54a"/><circle cx="70" cy="52" r="29" fill="${C.skin[1]}"/><path d="M41,50 Q38,18 70,18 Q102,18 99,50 Q88,34 70,34 Q52,34 41,50 Z" fill="#1b1b1b"/><path d="M52,55 q6,5 12,0 M76,55 q6,5 12,0 M62,68 q8,5 16,0" stroke="${C.ink}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M70,84 Q82,96 80,122 H60 Q58,96 70,84 Z" fill="${C.skin[2]}"/><path d="M70,88 V122" stroke="${C.skin[0]}" stroke-width="2.600"/>`),
  'trait-service': () => medal('#ff9f1c', basin(70, 122, 2.9) + palm2(48, 66, 160, 1, C.skin[1], 0.95) + palm2(92, 66, 200, -1, C.skin[2], 0.95) + `<path d="M70,20 Q80,34 70,42 Q60,34 70,20 Z M36,26 Q43,36 36,42 Q29,36 36,26 Z M104,26 Q111,36 104,42 Q97,36 104,26 Z" fill="#1c7ed6"/>`),
  'trait-merci': () => medal('#ffd54a', person(70, 124, { robe: C.red, sash: '#ffffff', skin: C.skin[1], hair: '#1b1b1b', s: 2.1, arms: 'up' }) + heart(30, 46, 1.6) + heart(110, 46, 1.6) + heart(70, 24, 1.2)),
  'trait-emmanuel': () => medal('#ff8f4a', sun(70, 62, 30, '#ffe28a') + `<path d="M4,96 Q70,78 136,96 Q120,140 70,140 Q20,140 4,96 Z" fill="#23803f"/>` + person(56, 122, { ...JESUS, s: 1.8, arms: 'reach' }) + person(100, 122, { robe: '#2b3dd8', skin: C.skin[0], hair: '#1b1b1b', s: 1.15, arms: 'reach', flip: true })),
};
