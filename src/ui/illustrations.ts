/**
 * Illustrations dessinées en SVG, dans un style « livre d'images ».
 *
 * Analogie : une petite bibliothèque de composants. Les fonctions de base
 * (person, sheep, donkey, hills…) renvoient des morceaux de SVG ; chaque
 * scène les assemble. Pour une nouvelle image, on compose ces briques.
 *
 * Dans le contenu JSON, une icône qui commence par "ill:" désigne une
 * illustration de ce fichier (ex. "ill:samaritain-route"). Sinon c'est un emoji.
 * Les illustrations sont décoratives (aria-hidden) : le texte raconte tout.
 */

import {
  C, person, lying, sheep, donkey, hills, sun, tree, palm, house, heart, coin, bubble, notes, rays, sheepOnShoulders, JESUS, SAMARITAN, SHEPHERD, NICODEME, nightSky, moon, lantern, noelStar, nightRoofs,
} from './drawing';
import { noelScenes } from './noelScenes';
import { picto } from './pictos';

/* ------------------------------------------------------------------ */
/* Scènes                                                               */
/* ------------------------------------------------------------------ */

const scenes: Record<string, () => string> = {
  // --- Le bon Samaritain ---
  'samaritain-question': () =>
    hills(C.sky) + sun(170, 26) + tree(40, 104, 1.3, '#8fb07a') +
    person(78, 116, { ...JESUS, arms: 'reach' }) +
    person(124, 116, { robe: '#3f51b5', sash: C.gold, skin: C.skin[3], hair: '#1b1b1b', beard: '#1b1b1b', flip: true }) +
    bubble(140, 52, '?'),
  'samaritain-route': () =>
    hills(C.skyWarm, '#d9b26f', '#c99a55') + sun(30, 24, 10) +
    `<path d="M20,140 C60,110 120,120 140,96 C160,74 150,60 190,50" stroke="${C.road}" stroke-width="16" fill="none" stroke-linecap="round"/>` +
    `<g fill="#cdbfa8"><rect x="150" y="34" width="40" height="18"/><rect x="150" y="28" width="6" height="6"/><rect x="164" y="28" width="6" height="6"/><rect x="178" y="28" width="6" height="6"/></g>` +
    palm(28, 108, 0.9) + lying(98, 124, '#3f51b5'),
  'samaritain-passent': () =>
    hills(C.skyWarm, '#d9b26f', '#c99a55') +
    `<path d="M0,118 C60,110 140,112 200,104" stroke="${C.road}" stroke-width="22" fill="none"/>` +
    lying(52, 128, '#3f51b5') +
    person(150, 106, { robe: '#ffffff', sash: '#2340ff', scarf: '#2340ff', skin: C.skin[2], beard: '#9e9e9e', arms: 'down' }) +
    `<path d="M165,96 L180,96 M174,91 L180,96 L174,101" stroke="${C.ink}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  'samaritain-arrive': () =>
    hills(C.skyWarm, '#d9b26f', '#c99a55') + sun(170, 24, 10) +
    `<path d="M0,118 C60,110 140,112 200,104" stroke="${C.road}" stroke-width="22" fill="none"/>` +
    lying(140, 126, '#3f51b5') + donkey(52, 118) + person(86, 118, { ...SAMARITAN, arms: 'reach' }) + heart(112, 66, 1.3),
  'samaritain-soins': () =>
    hills(C.skyWarm, '#d9b26f', '#c99a55') +
    lying(110, 124, '#3f51b5') +
    `<g transform="translate(78 124)"><path d="M-10,0 L-6,-16 Q0,-20 6,-16 L10,0 Z" fill="${SAMARITAN.robe}"/><circle cx="2" cy="-22" r="6.5" fill="${SAMARITAN.skin}"/><path d="M-3,-20 Q2,-12 7,-20 Z" fill="#1b1b1b"/><path d="M5,-14 L16,-10" stroke="${SAMARITAN.robe}" stroke-width="5" stroke-linecap="round"/></g>` +
    `<g transform="translate(60 124)"><path d="M-5,0 L-6,-10 Q0,-15 6,-10 L5,0 Z" fill="#c9773a"/><rect x="-2.5" y="-17" width="5" height="5" fill="#c9773a"/></g>` +
    `<path d="M86,112 L94,114" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>` +
    heart(100, 70, 1.1, '#ff6b81'),
  'samaritain-auberge': () =>
    hills(C.sky) +
    `<g transform="translate(130 112)"><rect x="-34" y="-40" width="68" height="40" fill="#f7f4ee"/><rect x="-36" y="-44" width="72" height="5" fill="#e6dfd2"/><path d="M-6,0 L-6,-16 Q0,-22 6,-16 L6,0 Z" fill="#8b5a2b"/><rect x="-26" y="-30" width="9" height="8" fill="#3a2f28"/><rect x="17" y="-30" width="9" height="8" fill="#3a2f28"/><rect x="-12" y="-58" width="24" height="10" rx="2" fill="${C.gold}"/><path d="M0,-48 L0,-44" stroke="${C.wood}" stroke-width="2"/></g>` +
    donkey(34, 120, 0.9, false, '#3f51b5') +
    person(78, 120, { ...SAMARITAN, arms: 'give' }) +
    person(104, 120, { robe: '#795548', sash: '#ffd23f', skin: C.skin[3], hair: '#4e342e', flip: true, arms: 'reach' }) +
    coin(94, 98) + coin(98, 94),
  'samaritain-aimer': () =>
    `<rect width="200" height="140" fill="${C.skyWarm}"/>` + rays(100, 70, '#fff') + heart(100, 62, 3.4) +
    person(52, 124, { ...JESUS, arms: 'up' }) +
    person(140, 124, { ...SAMARITAN, arms: 'reach', flip: true }) +
    person(162, 124, { robe: '#3f51b5', skin: C.skin[3], hair: '#1b1b1b', flip: true, s: 0.8 }),

  // --- La brebis perdue ---
  'brebis-cent': () =>
    hills(C.sky) + sun(28, 26) +
    [30, 52, 74, 98, 120, 142, 164, 60, 86, 110, 134, 156].map((x, i) => sheep(x, i < 7 ? 124 : 106, i < 7 ? 0.9 : 0.7, i % 2 === 0)).join('') +
    person(182, 104, { ...SHEPHERD, flip: true, s: 0.9 }),
  'brebis-compte': () =>
    hills('#ffcf9e', '#9ccf6a', '#6fb24e') + sun(40, 64, 16, '#ff9e57') +
    `<g stroke="${C.wood}" stroke-width="3"><path d="M90,118 L190,118"/><path d="M90,104 L190,104"/>${[92, 112, 132, 152, 172, 188].map((x) => `<path d="M${x},96 L${x},124"/>`).join('')}</g>` +
    sheep(110, 116, 0.8) + sheep(136, 118, 0.8) + sheep(160, 116, 0.8) +
    person(64, 124, { ...SHEPHERD, arms: 'reach' }) + bubble(86, 56, '?'),
  'brebis-cherche': () =>
    `<rect width="200" height="140" fill="#6a72c8"/>` + `<circle cx="160" cy="26" r="10" fill="#fff3c4"/>` +
    `<path d="M0,140 L0,90 L40,60 L70,84 L110,40 L150,78 L200,56 L200,140 Z" fill="#8a7f72"/><path d="M0,140 L0,112 L50,96 L100,118 L150,100 L200,112 L200,140 Z" fill="#6f655a"/>` +
    sheep(118, 46, 0.6) + person(56, 108, { ...SHEPHERD, arms: 'reach' }) +
    `<circle cx="73" cy="90" r="5" fill="#ffd54a"/><circle cx="73" cy="90" r="10" fill="#ffd54a" opacity="0.35"/>`,
  'brebis-trouvee': () =>
    hills(C.sky) + sun(170, 26) +
    sheepOnShoulders(100, 124) + heart(140, 60, 1.2) + heart(62, 70, 0.8, '#ff6b81'),
  'brebis-fete': () =>
    hills(C.sky) + house(178, 102, 0.8, '#2340ff') + house(22, 100, 0.7, '#c8102e') +
    person(56, 124, { ...SHEPHERD, arms: 'up' }) +
    person(96, 124, { robe: '#7c4dff', sash: C.gold, scarf: '#ff4f7b', skin: C.skin[2], arms: 'up' }) +
    person(136, 124, { robe: '#e8590c', sash: '#2340ff', skin: C.skin[0], hair: '#1b1b1b', arms: 'up', flip: true }) +
    sheep(170, 126, 0.8, true) + notes(30, 50) + notes(160, 44) +
    ['#ff4f7b', '#ffd23f', '#2340ff', '#00c2a8', '#ff7a1a'].map((c, i) => `<rect x="${30 + i * 32}" y="${30 + (i % 2) * 14}" width="5" height="5" fill="${c}" transform="rotate(${i * 25} ${32 + i * 32} ${32 + (i % 2) * 14})"/>`).join(''),
  'brebis-ciel': () =>
    `<rect width="200" height="140" fill="#8fc8ff"/>` + rays(100, 30) + sun(100, 30, 14, '#fff3c4') +
    `<g fill="#fff" opacity="0.9"><ellipse cx="40" cy="70" rx="26" ry="10"/><ellipse cx="160" cy="76" rx="28" ry="10"/></g>` +
    heart(100, 86, 2.2) + sheep(100, 132, 0.9),

  // --- Nicodème (Jean 3) ---
  'nico-nuit': () =>
    nightSky() + moon(160, 28) + nightRoofs() +
    `<rect x="0" y="124" width="200" height="16" fill="#3d4290"/>` +
    person(100, 128, { ...NICODEME, arms: 'reach' }) + lantern(117, 110),
  'nico-rencontre': () =>
    nightSky('#18206a', '#3a46a8') + moon(30, 24) +
    `<rect x="0" y="112" width="200" height="28" fill="#cdb48e"/><rect x="0" y="108" width="200" height="6" fill="#b89c72"/>` +
    lantern(100, 100, 1.4) +
    person(62, 124, { ...JESUS, arms: 'give' }) + person(140, 124, { ...NICODEME, arms: 'reach', flip: true }),
  'nico-question': () =>
    nightSky('#18206a', '#3a46a8') +
    `<rect x="0" y="112" width="200" height="28" fill="#cdb48e"/>` + lantern(40, 100, 1.2) +
    person(110, 126, { ...NICODEME, s: 1.25, arms: 'up' }) + bubble(150, 46, '?') +
    `<g transform="translate(64 50)"><ellipse cx="0" cy="0" rx="13" ry="7" fill="#fff8e1"/><circle cx="-10" cy="-1" r="5" fill="${C.skin[2]}"/></g>`,
  'nico-vent': () =>
    nightSky('#1b2a78', '#4a5cb8') +
    `<path d="M0,112 C60,104 140,108 200,100 L200,140 L0,140 Z" fill="#2f5a3a"/>` +
    `<g transform="translate(168 112) rotate(14)">${palm(0, 0, 1.2)}</g>` +
    `<g fill="none" stroke="#e6ecff" stroke-width="2.4" stroke-linecap="round" opacity="0.85"><path d="M14,40 C40,30 60,48 86,38 q10,-4 8,-12"/><path d="M30,64 C60,56 90,72 120,60 q10,-4 6,-12"/><path d="M90,30 C110,24 130,36 150,28"/></g>` +
    `<g fill="#7cc36b"><ellipse cx="128" cy="52" rx="4" ry="2" transform="rotate(30 128 52)"/><ellipse cx="148" cy="40" rx="4" ry="2" transform="rotate(-20 148 40)"/><ellipse cx="110" cy="70" rx="4" ry="2"/></g>` +
    person(58, 126, { ...JESUS, arms: 'reach' }) + person(104, 126, { ...NICODEME, flip: true }),
  'nico-amour': () =>
    `<rect width="200" height="140" fill="#22307e"/>` + rays(100, 54, '#ffd54a') + `<circle cx="100" cy="54" r="40" fill="#ffe28a" opacity="0.7"/>` + heart(100, 60, 2.6) +
    `<path d="M0,112 C50,100 150,100 200,112 L200,140 L0,140 Z" fill="#2f5a3a"/>` +
    person(40, 130, { robe: '#ff7a1a', skin: C.skin[0], hair: '#1b1b1b', s: 0.8, arms: 'up' }) +
    person(70, 132, { robe: '#00a86b', skin: C.skin[2], scarf: '#ffd23f', s: 0.7, arms: 'up' }) +
    person(130, 132, { robe: '#2340ff', skin: C.skin[1], hair: '#3e2410', s: 0.75, arms: 'up', flip: true }) +
    person(162, 130, { robe: '#ff4f7b', skin: C.skin[3], hair: '#1b1b1b', s: 0.85, arms: 'up', flip: true }),
  'nico-aube': () =>
    `<rect width="200" height="140" fill="#ffcf9e"/>` + rays(100, 92, '#fff3c4') + sun(100, 92, 16, '#ffb74d') +
    hills('none', '#9ccf6a', '#6fb24e') +
    person(100, 128, { ...NICODEME, arms: 'up' }) +
    `<g transform="translate(146 126)"><path d="M0,0 Q-1,-10 0,-16" stroke="#3f8f2f" stroke-width="2.4" fill="none"/><path d="M0,-12 Q-9,-18 -12,-10 Q-5,-9 0,-12Z M0,-15 Q8,-22 12,-14 Q5,-12 0,-15Z" fill="#5fae45"/></g>`,

  // --- Temps de Noël ---
  'mission-noel': () =>
    nightSky('#0b1240', '#2a3a8a') + noelStar(100, 34, 1.3) + nightRoofs() +
    `<path d="M0,124 C60,116 140,118 200,112 L200,140 L0,140 Z" fill="#2f5a3a"/>` +
    person(70, 132, { robe: '#2340ff', skin: C.skin[0], hair: '#1b1b1b', s: 0.8, arms: 'reach' }) + lantern(83, 117, 0.8) +
    person(102, 132, { robe: '#ff4f7b', skin: C.skin[1], scarf: '#ffffff', s: 0.78, arms: 'reach' }) + lantern(115, 117, 0.8) +
    person(134, 132, { robe: '#00a86b', skin: C.skin[0], hair: '#1b1b1b', s: 0.82, arms: 'reach' }) + lantern(147, 117, 0.8),
  'noel-creche': () =>
    nightSky('#0b1240', '#2a3a8a') + noelStar(100, 26, 1.1) +
    `<path d="M100,16 L64,140 L136,140 Z" fill="#ffe28a" opacity="0.18"/>` +
    `<path d="M0,120 C60,112 140,114 200,108 L200,140 L0,140 Z" fill="#2f5a3a"/>` +
    `<g transform="translate(100 124)"><path d="M-44,0 L-44,-34 L0,-56 L44,-34 L44,0" fill="#8b5a2b"/><path d="M-50,-32 L0,-60 L50,-32" stroke="#5d3a1a" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="-36" y="-32" width="72" height="32" fill="#3e2410"/>` +
    `<circle cx="0" cy="-10" r="16" fill="#ffd54a" opacity="0.35"/><path d="M-12,0 L-8,-10 L8,-10 L12,0 Z" fill="#c99a55"/><ellipse cx="0" cy="-12" rx="9" ry="4.5" fill="#fff8e1"/><circle cx="-6" cy="-13" r="3.6" fill="${C.skin[1]}"/></g>` +
    person(56, 126, { robe: '#2340ff', skin: C.skin[1], scarf: '#ffffff', s: 0.85, flip: false }) +
    person(144, 126, { robe: '#c0703a', skin: C.skin[0], beard: '#2b1a10', scarf: '#e8d8b0', s: 0.9, flip: true, staff: true }),
  'trait-noel': () =>
    `<circle cx="70" cy="70" r="70" fill="#fff6dc"/>` + noelStar(70, 32, 1) +
    heart(70, 104, 2.4, '#ff4f7b') +
    `<g transform="translate(70 84)"><path d="M0,0 Q-1,-14 0,-26" stroke="#2e7d32" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M0,-18 Q-16,-28 -22,-14 Q-10,-12 0,-18Z M0,-24 Q14,-36 22,-22 Q10,-18 0,-24Z" fill="#43a047"/></g>`,

  // --- Bandeaux des missions ---
  'mission-compassion': () =>
    hills(C.skyWarm, '#d9b26f', '#c99a55') + sun(176, 22, 10) +
    `<path d="M0,120 C60,112 140,114 200,106" stroke="${C.road}" stroke-width="20" fill="none"/>` +
    donkey(150, 118, 0.95, true, '#3f51b5') + person(110, 120, { ...SAMARITAN, arms: 'reach' }) + heart(70, 60, 1.6),
  'mission-fidelite': () =>
    `<rect width="200" height="140" fill="#9fd4ff"/>` +
    ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa'].map((c, i) => `<path d="M${20 + i * 6},140 A${80 - i * 6},${80 - i * 6} 0 0 1 ${180 - i * 6},140" stroke="${c}" stroke-width="6" fill="none"/>`).join('') +
    `<g transform="translate(100 118)"><path d="M-46,-4 L46,-4 L36,14 L-36,14 Z" fill="#7a4a22"/><rect x="-26" y="-22" width="52" height="18" fill="#a65f2a"/><path d="M-30,-22 L0,-36 L30,-22 Z" fill="#6b3412"/><rect x="-4" y="-16" width="8" height="12" fill="#3e1f0a"/></g>` +
    `<path d="M0,128 Q50,120 100,130 T200,126 L200,140 L0,140 Z" fill="#3fa7e0"/>` +
    `<g transform="translate(150 50)" fill="#fff"><path d="M0,0 Q-10,-10 -18,-4 Q-10,-4 -4,2Z"/><ellipse cx="2" cy="2" rx="9" ry="5"/><path d="M0,0 Q8,-12 16,-8 Q8,-4 4,2Z"/><path d="M10,1 l5,1 l-5,2Z" fill="#f2a705"/><path d="M14,4 q4,4 7,3" stroke="#5b7a2a" stroke-width="1.2" fill="none"/></g>`,
  'mission-cherche': () =>
    hills('#ffe7c2', '#9ccf6a', '#6fb24e') + sun(32, 30, 12, '#ffb74d') +
    sheepOnShoulders(110, 126) + sheep(40, 124, 0.7) + sheep(170, 124, 0.7, true) + heart(150, 64, 1.2),
  'mission-coeur': () =>
    hills('#ffd9a8', '#a5d46a', '#7cb94e') + sun(170, 30, 13, '#ff9e57') +
    person(78, 122, { robe: '#e53935', sash: C.gold, skin: C.skin[2], hair: '#3e2410', s: 0.85, arms: 'reach' }) +
    `<g transform="translate(104 96)"><path d="M0,24 L0,0 Q12,-6 20,8 L20,24" stroke="${C.gold}" stroke-width="3" fill="none"/>${[4, 8, 12, 16].map((x) => `<path d="M${x},24 L${x},${x < 10 ? 4 : 6}" stroke="#fff8e1" stroke-width="0.8"/>`).join('')}</g>` +
    sheep(150, 124, 0.8, true) + sheep(40, 126, 0.7) + notes(140, 70) + heart(100, 50, 1.3),

  // --- Médaillons des traits du Christ ---
  'trait-compassion': () =>
    // Quelqu'un se penche et tend la main à une personne à terre.
    `<circle cx="70" cy="70" r="70" fill="#fff2f2"/>` + heart(70, 40, 1.9) +
    lying(98, 112, '#3f51b5') +
    `<g transform="translate(46 112)"><ellipse cx="0" cy="0.5" rx="11" ry="2.5" fill="#000" opacity="0.15"/><path d="M-10,0 L-5,-22 Q2,-26 8,-20 L10,0 Z" fill="#00897b"/><circle cx="8" cy="-27" r="6.5" fill="${C.skin[1]}"/><path d="M3,-25 Q8,-17 13,-25 Z" fill="#1b1b1b"/><path d="M6,-17 L24,-8" stroke="#00897b" stroke-width="5" stroke-linecap="round"/><circle cx="25" cy="-7.5" r="2.8" fill="${C.skin[1]}"/></g>`,
  'trait-fidelite': () =>
    // La promesse : l'arc-en-ciel et la colombe qui rapporte le rameau d'olivier.
    `<circle cx="70" cy="70" r="70" fill="#eef6ff"/>` +
    ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa'].map((c, i) => `<path d="M${16 + i * 5},104 A${54 - i * 5},${54 - i * 5} 0 0 1 ${124 - i * 5},104" stroke="${c}" stroke-width="5" fill="none"/>`).join('') +
    `<g transform="translate(66 86) scale(2.2)" fill="#fff" stroke="#c9cde6" stroke-width="0.4"><path d="M0,0 Q-10,-12 -19,-6 Q-10,-5 -4,2Z"/><ellipse cx="2" cy="2" rx="9" ry="5"/><path d="M0,0 Q8,-13 17,-9 Q8,-4 4,2Z"/><path d="M10,1 l5,1 l-5,2Z" fill="#f2a705" stroke="none"/><path d="M14,4 q4,4 8,3" stroke="#5b7a2a" stroke-width="1" fill="none"/><ellipse cx="20" cy="6" rx="2.2" ry="1" fill="#7cb342" stroke="none"/></g>`,
  'trait-cherche': () =>
    `<circle cx="70" cy="70" r="70" fill="#fff8e6"/>` +
    `<g transform="translate(52 40)"><rect x="-10" y="0" width="20" height="30" rx="4" fill="${C.gold}"/><rect x="-6" y="4" width="12" height="20" rx="3" fill="#fff3c4"/><circle cx="0" cy="14" r="14" fill="#ffd54a" opacity="0.4"/><path d="M-8,0 Q0,-12 8,0" stroke="${C.ink}" stroke-width="2.5" fill="none"/></g>` +
    sheep(84, 112, 2.1),
  'trait-paix': () =>
    // Une étoile paisible au-dessus d'une mer calmée.
    `<circle cx="70" cy="70" r="70" fill="#fff6dc"/>` +
    `<circle cx="70" cy="56" r="34" fill="#ffd54a" opacity="0.25"/>` +
    `<path d="M70,26 L78,46 L100,46 L82,59 L89,80 L70,67 L51,80 L58,59 L40,46 L62,46 Z" fill="#ffd54a" stroke="#e0a800" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="M62,55 q3,-3 6,0 M72,55 q3,-3 6,0" stroke="#7a4b12" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M64,61 q6,5 12,0" stroke="#7a4b12" stroke-width="2" fill="none" stroke-linecap="round"/>` +
    `<path d="M14,100 Q42,92 70,100 T126,100 L126,118 Q70,138 14,118 Z" fill="#4aa3df"/><path d="M24,108 Q47,102 70,108 T116,108" stroke="#fff" stroke-width="2" fill="none" opacity="0.8"/>`,
  'trait-coeur': () =>
    `<circle cx="70" cy="70" r="70" fill="#f1efff"/>` +
    `<path d="M14,70 Q70,18 126,70 Q70,122 14,70 Z" fill="#fff" stroke="${C.ink}" stroke-width="4"/>` +
    `<circle cx="70" cy="70" r="24" fill="#2340ff"/>` + heart(70, 74, 1.6, '#ff4f7b'),

  ...noelScenes,
};

/** Code SVG complet d'une illustration (ou null si le nom est inconnu). */
export function illustration(name: string): string | null {
  const draw = scenes[name];
  if (!draw) return null;
  const square = name.startsWith('trait-');
  return `<svg class="ill"${square ? ' style="border-radius:50%"' : ''} viewBox="0 0 ${square ? '140 140' : '200 140'}" aria-hidden="true" focusable="false">${draw()}</svg>`;
}

/**
 * Rend une icône de contenu : illustration si elle commence par "ill:",
 * sinon l'emoji tel quel (dans un span décoratif).
 */
export function renderIcon(icon: string): string {
  // "img:/books/…" : une vraie image (par exemple une page d'un livre illustré).
  if (icon.startsWith('img:')) {
    const src = icon.slice(4).replace(/^\//, import.meta.env.BASE_URL);
    return `<img class="ill ill-img" src="${src}" alt="" loading="lazy" decoding="async">`;
  }
  if (icon.startsWith('ill:')) {
    const svg = illustration(icon.slice(4));
    if (svg) return svg;
  }
  if (icon.startsWith('pic:')) return picto(icon.slice(4));
  return `<span aria-hidden="true">${icon}</span>`;
}
