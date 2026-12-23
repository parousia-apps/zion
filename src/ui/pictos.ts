/** Une idée par image, comprise sans savoir lire. Dans le contenu JSON : "pic:etoile", "pic:mains"… */

const INK = '#14123a';
const GOLD = '#f2b705';
const SUN = '#ffd54a';
const RED = '#c8102e';
const WOOD = '#8b5a2b';
const SKIN = ['#7a4a2a', '#8d5524', '#a8693a', '#c68642'];

function face(x: number, y: number, r: number, skin: string, hair: string, mouth = 'smile'): string {
  const k = r / 10;
  const mouths: Record<string, string> = {
    smile: `<path d="M-4,3.500 q4,4 8,0" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`,
    sing: `<ellipse cx="0" cy="5" rx="3" ry="3.6" fill="#5c0a18"/>`,
    hush: `<path d="M-2.5,4.6 h5" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`,
  };
  return `<g transform="translate(${x} ${y}) scale(${k})"><circle r="10" fill="${skin}"/>
    <path d="M-10,-1 Q-11,-12 0,-12 Q11,-12 10,-1 Q6,-6 0,-6 Q-6,-6 -10,-1 Z" fill="${hair}"/>
    <circle cx="-3.6" cy="-0.500" r="1.400" fill="${INK}"/><circle cx="3.6" cy="-0.500" r="1.400" fill="${INK}"/>${mouths[mouth]}</g>`;
}

const kid = (x: number, y: number, s: number, robe: string, skin: string, hair: string, mouth = 'smile') =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10,0 L-8,-17 Q0,-23 8,-17 L10,0 Z" fill="${robe}"/>${face(0, -27, 9, skin, hair, mouth)}</g>`;

const star = (x: number, y: number, r: number, color = SUN) =>
  `<polygon fill="${color}" points="${Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const d = i % 2 ? r * 0.44 : r;
    return `${(x + Math.cos(a) * d).toFixed(1)},${(y + Math.sin(a) * d).toFixed(1)}`;
  }).join(' ')}"/>`;

const heart = (x: number, y: number, s: number, color = RED) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0,16 C-22,2 -20,-16 -9,-16 C-4,-16 -1,-12 0,-8 C1,-12 4,-16 9,-16 C20,-16 22,2 0,16 Z" fill="${color}"/>`;

const hand = (x: number, y: number, a: number, flip: number, skin: string) =>
  `<g transform="translate(${x} ${y}) rotate(${a}) scale(${flip} 1)" fill="${skin}"><rect x="-9" y="-5" width="18" height="22" rx="8"/>
    <rect x="-9" y="-19" width="4" height="20" rx="2"/><rect x="-4.4" y="-22" width="4" height="22" rx="2"/><rect x="0.200" y="-21.500" width="4" height="22" rx="2"/><rect x="4.800" y="-18" width="4" height="20" rx="2"/>
    <rect x="-16" y="-3" width="4.600" height="16" rx="2.300" transform="rotate(-38 -13 5)"/></g>`;

const foot = (x: number, y: number, a: number, flip: number, skin: string) =>
  `<g transform="translate(${x} ${y}) rotate(${a}) scale(${flip} 1)" fill="${skin}"><path d="M-7,-8 Q-9,-17 0,-17 Q9,-17 8,-6 Q7,2 6,10 Q5,18 -1,18 Q-7,18 -6,10 Q-5,2 -7,-8 Z"/>
    <circle cx="-6" cy="-20" r="3.600"/><circle cx="-0.500" cy="-22" r="2.800"/><circle cx="4" cy="-21" r="2.400"/><circle cx="7.600" cy="-18.500" r="2.100"/><circle cx="10" cy="-15" r="1.800"/></g>`;

const cloud = (x: number, y: number, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff"><circle cx="-9" cy="0" r="7"/><circle cx="0" cy="-4" r="9"/><circle cx="10" cy="0" r="7"/><rect x="-14" y="0" width="29" height="7" rx="3.500"/></g>`;

const yellowFace = (mouth: string, brows = '') =>
  `<circle cx="32" cy="32" r="22" fill="${SUN}"/><circle cx="24" cy="28" r="3" fill="${INK}"/><circle cx="40" cy="28" r="3" fill="${INK}"/>${mouth}${brows}`;

const lines = (d: string, color: string, w = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

const PICTOS: Record<string, [string, string]> = {
  amis: ['#ffd54a', kid(21, 60, 1, '#2b6fe0', SKIN[0], '#1b1b1b') + kid(43, 60, 1, RED, SKIN[2], '#3e2410') + lines('M24,42 Q32,38 40,42', SKIN[0], 5)],
  bois: ['#8fd0ff', [[21, 42], [43, 42], [32, 24]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11.500" fill="${WOOD}"/><circle cx="${x}" cy="${y}" r="8.500" fill="#e0a868"/><circle cx="${x}" cy="${y}" r="5" fill="none" stroke="${WOOD}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="1.600" fill="${WOOD}"/>`).join('')],
  bouche: ['#ffe2b8', `<path d="M9,30 Q21,16 32,24 Q43,16 55,30 Q46,50 32,50 Q18,50 9,30 Z" fill="${RED}"/><path d="M16,31 Q32,26 48,31 Q42,42 32,42 Q22,42 16,31 Z" fill="#5c0a18"/><path d="M18,30.500 Q32,26.500 46,30.500 L43,35 Q32,32.500 21,35 Z" fill="#fff"/>`],
  cacher: ['#8fd0ff', face(32, 29, 13, SKIN[1], '#1b1b1b', 'hush') + `<path d="M0,64 V44 Q6,34 15,39 Q21,30 32,36 Q43,30 49,39 Q58,34 64,44 V64 Z" fill="#0f7a43"/>` + `<circle cx="15" cy="50" r="2.400" fill="${RED}"/><circle cx="45" cy="52" r="2.400" fill="${RED}"/><circle cx="31" cy="46" r="2.400" fill="${RED}"/>`],
  chemin: ['#8fd0ff', `<circle cx="46" cy="16" r="7" fill="${SUN}"/><path d="M0,34 Q18,22 34,30 Q50,22 64,32 V64 H0 Z" fill="#4fae45"/><path d="M12,64 C16,48 44,50 40,42 C37,36 26,37 31,29 L34,29 C32,35 45,35 50,42 C57,52 38,54 38,64 Z" fill="#ffe2b8"/>`],
  ciel: ['#2b7bff', Array.from({ length: 9 }, (_, i) => `<path d="M32,22 L${32 + Math.cos((i / 9) * 6.28 - 0.1) * 50},${22 + Math.sin((i / 9) * 6.28 - 0.1) * 50} L${32 + Math.cos((i / 9) * 6.28 + 0.1) * 50},${22 + Math.sin((i / 9) * 6.28 + 0.1) * 50} Z" fill="#fff3c4" opacity="0.5"/>`).join('') + `<circle cx="32" cy="22" r="11" fill="${SUN}"/>` + cloud(16, 44, 1) + cloud(48, 48, 1.1)],
  coeur: ['#ffd1dc', heart(32, 34, 1.15) + lines('M18,24 Q20,20 24,21', '#ff8fa3', 3)],
  colere: ['#ffd54a', `<circle cx="32" cy="34" r="21" fill="#e53935"/><circle cx="24" cy="33" r="3" fill="${INK}"/><circle cx="40" cy="33" r="3" fill="${INK}"/>` + lines('M17,23 L28,29 M47,23 L36,29', INK, 4) + lines('M23,46 Q32,38 41,46', INK, 3.500) + lines('M8,16 Q12,12 9,7 M56,16 Q52,12 55,7', '#e53935', 3)],
  couronne: ['#5b2bd0', `<path d="M12,46 L8,20 L21,31 L32,13 L43,31 L56,20 L52,46 Z" fill="${GOLD}"/><rect x="11" y="44" width="42" height="8" rx="3" fill="${SUN}"/><circle cx="32" cy="12" r="3.600" fill="${RED}"/><circle cx="8" cy="19" r="3" fill="#2be0c0"/><circle cx="56" cy="19" r="3" fill="#2be0c0"/><circle cx="32" cy="38" r="4" fill="${RED}"/><circle cx="20" cy="40" r="2.600" fill="#2be0c0"/><circle cx="44" cy="40" r="2.600" fill="#2be0c0"/>`],
  creche: ['#1b2a86', star(32, 13, 9) + `<path d="M18,56 L26,42 M46,56 L38,42" stroke="${WOOD}" stroke-width="4" stroke-linecap="round"/><path d="M10,34 L54,34 L47,48 L17,48 Z" fill="${WOOD}"/><path d="M12,35 L16,27 L20,34 L25,26 L29,34 L36,26 L40,34 L45,27 L49,34 L53,30 L52,37 L12,37 Z" fill="${SUN}"/><ellipse cx="36" cy="31" rx="14" ry="6" fill="#fff"/><circle cx="21" cy="29" r="6" fill="${SKIN[2]}"/><path d="M18.500,29.500 q1.200,1.200 2.400,0" stroke="${INK}" stroke-width="1" fill="none"/>`],
  eau: ['#d8f3ff', `<path d="M32,8 C44,24 50,32 50,40 A18,18 0 0 1 14,40 C14,32 20,24 32,8 Z" fill="#1c7ed6"/>` + lines('M22,42 Q23,50 31,51', '#fff', 3.500)],
  ecole: ['#ffd54a', `<path d="M22,18 Q22,8 32,8 Q42,8 42,18" fill="none" stroke="#8a0b1f" stroke-width="4"/><rect x="14" y="15" width="36" height="41" rx="10" fill="${RED}"/><path d="M14,28 Q32,40 50,28 V25 Q50,15 40,15 H24 Q14,15 14,25 Z" fill="#e53950"/><rect x="20" y="38" width="24" height="13" rx="4" fill="${SUN}"/><rect x="29" y="30" width="6" height="8" rx="2" fill="${SUN}"/>`],
  encens: ['#7c3aed', lines('M32,30 C22,24 42,18 32,8 M22,30 C16,25 28,20 21,13 M42,30 C36,25 48,20 42,13', '#fff', 3) + `<path d="M12,34 H52 Q50,48 38,50 L42,57 H22 L26,50 Q14,48 12,34 Z" fill="${GOLD}"/><rect x="10" y="31" width="44" height="6" rx="3" fill="${SUN}"/><circle cx="32" cy="43" r="3" fill="${RED}"/>`],
  etoile: ['#1b2a86', star(32, 33, 24) + star(32, 33, 13, '#fff3c4') + `<circle cx="10" cy="14" r="1.600" fill="#fff"/><circle cx="54" cy="12" r="1.600" fill="#fff"/><circle cx="55" cy="52" r="1.600" fill="#fff"/>`],
  famille: ['#ff9f1c', kid(18, 58, 1, '#0f7a43', SKIN[0], '#1b1b1b') + kid(46, 58, 1, '#7c3aed', SKIN[1], '#3e2410') + kid(32, 62, 0.72, '#fff', SKIN[1], '#1b1b1b')],
  force: ['#2b3dd8', `<g fill="#b4530f">${Array.from({ length: 12 }, (_, i) => `<circle cx="${32 + Math.cos((i / 12) * 6.28) * 17}" cy="${33 + Math.sin((i / 12) * 6.28) * 17}" r="7"/>`).join('')}</g><circle cx="32" cy="34" r="16" fill="${GOLD}"/><circle cx="19" cy="21" r="4" fill="${GOLD}"/><circle cx="45" cy="21" r="4" fill="${GOLD}"/><circle cx="26" cy="31" r="2.400" fill="${INK}"/><circle cx="38" cy="31" r="2.400" fill="${INK}"/><path d="M28,37 H36 L32,42 Z" fill="${INK}"/>` + lines('M32,42 V44 M26,45 Q29,48 32,44 Q35,48 38,45', INK, 2)],
  fuite: ['#ffd54a', `<path d="M27,24 L38,26 L34,42 L22,40 Z" fill="${RED}"/>` + lines('M24,40 L14,50 M32,41 L42,46 L40,57', INK, 5) + lines('M36,28 L48,32 M28,27 L18,32', SKIN[1], 4.500) + face(39, 16, 8, SKIN[1], '#1b1b1b', 'hush') + lines('M4,22 H14 M2,32 H11 M5,42 H12', '#b4530f', 3)],
  gateau: ['#ffb3c6', `<rect x="12" y="34" width="40" height="20" rx="4" fill="#fff"/><path d="M12,38 Q12,30 20,30 H44 Q52,30 52,38 Q48,44 44,38 Q40,44 36,38 Q32,44 28,38 Q24,44 20,38 Q16,44 12,38 Z" fill="${RED}"/>${[22, 32, 42].map((x) => `<rect x="${x - 1.8}" y="19" width="3.600" height="12" fill="#2b6fe0"/><path d="M${x},9 Q${x + 4},15 ${x},18 Q${x - 4},15 ${x},9 Z" fill="#ff7a1a"/>`).join('')}<rect x="8" y="53" width="48" height="4" rx="2" fill="#7c3aed"/>`],
  groupe: ['#8fd0ff', [[14, 44, 0], [32, 42, 2], [50, 44, 1]].map(([x, y, k]) => kid(x, y, 0.72, ['#0f7a43', '#7c3aed', '#ff7a1a'][k], SKIN[k], '#1b1b1b')).join('') + [[8, 64, 3], [24, 64, 0], [40, 64, 2], [56, 64, 1]].map(([x, y, k], i) => kid(x, y, 0.78, ['#2b6fe0', RED, '#0b7285', GOLD][i], SKIN[k], '#3e2410')).join('')],
  joie: ['#ff7a1a', yellowFace(`<path d="M19,36 H45 Q44,49 32,49 Q20,49 19,36 Z" fill="#5c0a18"/><path d="M25,46 Q32,41 39,46 Q36,49 32,49 Q28,49 25,46 Z" fill="#ff6b81"/>`)],
  jouet: ['#8fd0ff', `<circle cx="17" cy="18" r="8" fill="#a9672f"/><circle cx="47" cy="18" r="8" fill="#a9672f"/><circle cx="17" cy="18" r="4" fill="#ffd1a8"/><circle cx="47" cy="18" r="4" fill="#ffd1a8"/><circle cx="32" cy="32" r="19" fill="#a9672f"/><ellipse cx="32" cy="39" rx="9" ry="7.500" fill="#ffd1a8"/><circle cx="25" cy="28" r="2.600" fill="${INK}"/><circle cx="39" cy="28" r="2.600" fill="${INK}"/><ellipse cx="32" cy="36" rx="3" ry="2.200" fill="${INK}"/>` + lines('M28,41 Q32,45 36,41', INK, 2) + `<path d="M32,54 L20,48 V60 Z M32,54 L44,48 V60 Z" fill="${RED}"/><circle cx="32" cy="54" r="3.600" fill="${SUN}"/>`],
  lanterne: ['#1b2a86', `<circle cx="32" cy="36" r="25" fill="${SUN}" opacity="0.3"/>` + lines('M22,18 Q32,2 42,18', GOLD, 3.500) + `<path d="M20,20 Q32,10 44,20 Z" fill="${RED}"/><rect x="19" y="20" width="26" height="30" rx="5" fill="#fff3c4"/><path d="M32,25 Q41,37 32,46 Q23,37 32,25 Z" fill="#ff7a1a"/><path d="M32,33 Q36,39 32,44 Q28,39 32,33 Z" fill="${SUN}"/><rect x="16" y="49" width="32" height="7" rx="3" fill="${RED}"/>` + lines('M25.500,21 V49 M38.500,21 V49', RED, 2.200)],
  lit: ['#1b2a86', `<path d="M49,8 A9,9 0 1 0 57,20 A7.500,7.500 0 0 1 49,8 Z" fill="${SUN}"/>` + `<rect x="7" y="24" width="5" height="32" rx="2" fill="${WOOD}"/><rect x="52" y="36" width="5" height="20" rx="2" fill="${WOOD}"/><rect x="8" y="42" width="48" height="8" fill="${WOOD}"/><rect x="13" y="33" width="14" height="9" rx="4" fill="#fff"/>` + `<circle cx="21" cy="31" r="7" fill="${SKIN[1]}"/><path d="M14,30 Q14,23 21,23 Q28,23 28,30 Q22,26 14,30 Z" fill="#1b1b1b"/>` + lines('M17.500,32 q1.500,1.400 3,0 M22.500,32 q1.500,1.400 3,0', INK, 1.300) + `<path d="M27,42 Q28,32 40,33 Q54,33 54,43 Z" fill="${RED}"/>`],
  livre: ['#c8102e', `<path d="M8,18 Q20,12 32,19 Q44,12 56,18 V50 Q44,44 32,51 Q20,44 8,50 Z" fill="#fff"/>` + lines('M32,19 V51', '#b9bede', 2) + lines('M14,24 Q20,21.500 27,24 M14,31 Q20,28.500 27,31 M14,38 Q20,35.500 27,38 M37,24 Q44,21.500 50,24 M37,31 Q44,28.500 50,31 M37,38 Q44,35.500 50,38', '#2b3dd8', 2) + `<path d="M40,15.500 V30 L43.500,26.500 L47,30 V14.800 Z" fill="${GOLD}"/>`],
  mains: ['#ffd54a', hand(19, 38, -10, 1, SKIN[1]) + hand(45, 38, 10, -1, SKIN[1])],
  maison: ['#8fd0ff', `<rect x="0" y="52" width="64" height="12" fill="#4fae45"/><rect x="15" y="29" width="34" height="26" fill="#fff"/><path d="M8,31 L32,10 L56,31 Z" fill="${RED}"/><path d="M27,55 V43 Q32,36 37,43 V55 Z" fill="#2b3dd8"/><rect x="19" y="34" width="7" height="7" fill="${SUN}"/><rect x="38" y="34" width="7" height="7" fill="${SUN}"/>`],
  masque: ['#ff9f1c', `<path d="M10,18 Q32,8 54,18 Q58,52 32,58 Q6,52 10,18 Z" fill="#fff"/><path d="M16,28 Q22,22 28,28 Q22,33 16,28 Z M36,28 Q42,22 48,28 Q42,33 36,28 Z" fill="${INK}"/><path d="M18,39 Q32,44 46,39 Q42,52 32,52 Q22,52 18,39 Z" fill="${RED}"/>` + lines('M10,24 L0,20 M54,24 L64,20', '#7c3aed', 4) + `<circle cx="17" cy="37" r="3" fill="#ffb3c6"/><circle cx="47" cy="37" r="3" fill="#ffb3c6"/>`],
  merci: ['#0f9d58', `<path d="M14,12 H50 Q58,12 58,20 V38 Q58,46 50,46 H34 L22,58 L24,46 H14 Q6,46 6,38 V20 Q6,12 14,12 Z" fill="#fff"/>` + heart(32, 29, 0.78)],
  monde: ['#14123a', `<circle cx="32" cy="32" r="25" fill="#2b7bff"/><path d="M27,14 Q36,11 42,16 L44,23 L50,27 Q46,33 42,36 Q42,46 35,53 Q30,49 30,41 Q29,36 24,34 Q17,33 17,26 Q19,17 27,14 Z" fill="#3fae45"/><path d="M10,42 Q14,40 16,44 Q16,49 14,49 Q10,46 10,42 Z M50,14 Q55,18 56,24 Q51,22 50,14 Z" fill="#3fae45"/>` + lines('M14,20 Q18,12 25,9', '#fff', 2.500)],
  myrrhe: ['#ff9f1c', `<path d="M24,18 H40 L38,24 Q52,32 50,44 Q48,57 32,57 Q16,57 14,44 Q12,32 26,24 Z" fill="#7c3aed"/><rect x="21" y="13" width="22" height="7" rx="3" fill="${GOLD}"/><path d="M15,40 Q32,48 49,40 L50,46 Q32,54 14,46 Z" fill="${GOLD}"/><path d="M32,3 Q36,8 32,11 Q28,8 32,3 Z" fill="#fff"/>` + lines('M20,34 Q22,30 26,28', '#b794ff', 3)],
  nuit: ['#14123a', `<path d="M38,8 A25,25 0 1 0 56,44 A21,21 0 0 1 38,8 Z" fill="${SUN}"/>` + star(48, 22, 6, '#fff') + star(55, 34, 3.600, '#fff') + star(36, 26, 3.600, '#fff')],
  offrir: ['#0f7a43', `<rect x="12" y="28" width="40" height="28" rx="3" fill="${RED}"/><rect x="8" y="20" width="48" height="11" rx="3" fill="#e53950"/><rect x="28" y="20" width="8" height="36" fill="${SUN}"/><path d="M32,20 Q16,20 17,11 Q24,5 32,20 Q40,5 47,11 Q48,20 32,20 Z" fill="${SUN}"/>`],
  or: ['#c8102e', `<path d="M10,30 Q10,16 32,16 Q54,16 54,30 Z" fill="#6b3412"/><g fill="${SUN}" stroke="#b8860b" stroke-width="1.400"><circle cx="20" cy="30" r="6.500"/><circle cx="32" cy="27" r="6.500"/><circle cx="44" cy="30" r="6.500"/><circle cx="26" cy="33" r="6.500"/><circle cx="38" cy="33" r="6.500"/></g><rect x="10" y="34" width="44" height="21" rx="3" fill="${WOOD}"/><path d="M10,42 H54" stroke="${GOLD}" stroke-width="3"/><rect x="27" y="37" width="10" height="11" rx="2" fill="${GOLD}"/><circle cx="32" cy="42" r="2" fill="${INK}"/>`],
  paille: ['#8fd0ff', `<g stroke="${GOLD}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M32,38 L14,10 M32,38 L23,7 M32,38 V5 M32,38 L41,7 M32,38 L50,10"/><path d="M32,38 L18,58 M32,38 L26,60 M32,38 L38,60 M32,38 L46,58"/></g><g fill="#d99a00">${[[14, 10], [23, 7], [32, 5], [41, 7], [50, 10]].map(([x, y]) => `<ellipse cx="${x}" cy="${y + 3}" rx="3" ry="6"/>`).join('')}</g><rect x="22" y="34" width="20" height="8" rx="4" fill="${RED}"/>`],
  pain: ['#2b6fe0', `<ellipse cx="32" cy="38" rx="25" ry="16" fill="#8a4b16"/><ellipse cx="32" cy="35" rx="25" ry="15" fill="#d98a3d"/>` + lines('M18,28 L25,38 M29,25 L36,37 M40,26 L46,35', '#ffe2b8', 3.500)],
  paix: ['#2b7bff', `<g transform="translate(29 36) scale(1.6)" fill="#fff"><path d="M0,0 Q-6,-14 -16,-14 Q-13,-4 -6,2 Z"/><path d="M-3,-1 Q4,-9 12,-3 L18,-2 L13,1 Q9,9 -2,8 Q-9,8 -15,13 Q-13,3 -3,-1 Z"/><path d="M2,-1 Q3,-15 14,-17 Q14,-6 7,2 Z" fill="#dfe9ff"/><circle cx="11.500" cy="-2" r="1" fill="${INK}"/><path d="M15,-3 L19,-1.600 L15,0 Z" fill="${GOLD}"/></g>` + lines('M57,35 Q61,42 57,50', '#0f7a43', 2.400) + `<ellipse cx="54" cy="42" rx="4" ry="2.200" fill="#7ee08a"/><ellipse cx="61" cy="46" rx="4" ry="2.200" fill="#7ee08a"/>`],
  palais: ['#7c3aed', `<rect x="14" y="30" width="36" height="28" fill="${GOLD}"/><rect x="7" y="22" width="12" height="36" fill="${SUN}"/><rect x="45" y="22" width="12" height="36" fill="${SUN}"/><path d="M5,23 L13,10 L21,23 Z M43,23 L51,10 L59,23 Z" fill="${RED}"/><path d="M22,31 Q32,14 42,31 Z" fill="${RED}"/><path d="M26,58 V46 Q32,38 38,46 V58 Z" fill="${INK}"/><rect x="11" y="30" width="4" height="7" fill="${INK}"/><rect x="49" y="30" width="4" height="7" fill="${INK}"/>`],
  panier: ['#8fd0ff', lines('M14,34 Q32,-2 50,34', '#6b3412', 4) + `<circle cx="22" cy="30" r="8" fill="${RED}"/><circle cx="35" cy="27" r="8" fill="#ff7a1a"/><circle cx="45" cy="32" r="7" fill="#7c3aed"/><path d="M9,33 H55 L49,56 H15 Z" fill="#b8763a"/>` + lines('M12,41 H52 M14,49 H50 M22,34 L24,56 M32,34 V56 M42,34 L40,56', '#7a4a1e', 2)],
  parchemin: ['#0b7285', `<rect x="16" y="13" width="32" height="38" fill="#fff6dc"/><rect x="10" y="8" width="44" height="9" rx="4.500" fill="#d9a24e"/><rect x="10" y="47" width="44" height="9" rx="4.500" fill="#d9a24e"/>` + lines('M22,24 H42 M22,31 H42 M22,38 H34', '#8a4b16', 2.600) + heart(40, 38, 0.24)],
  pardon: ['#ffd1dc', heart(32, 34, 1.2) + `<g transform="rotate(-35 32 33)"><rect x="12" y="26" width="40" height="13" rx="6.500" fill="#ffe2b8" stroke="#d99a5b" stroke-width="1.400"/><rect x="25" y="26" width="14" height="13" fill="#fff"/><g fill="#d99a5b"><circle cx="18" cy="30.500" r="1.200"/><circle cx="18" cy="35" r="1.200"/><circle cx="46" cy="30.500" r="1.200"/><circle cx="46" cy="35" r="1.200"/></g></g>`],
  pieds: ['#8fd0ff', foot(21, 36, -8, -1, SKIN[2]) + foot(43, 36, 8, 1, SKIN[2])],
  pierre: ['#ff9f1c', `<ellipse cx="32" cy="51" rx="24" ry="9" fill="#5d6785"/><ellipse cx="33" cy="37" rx="18" ry="8" fill="#8791b0"/><ellipse cx="31" cy="24" rx="13" ry="7" fill="#b9c1da"/><ellipse cx="32" cy="13.500" rx="8" ry="5" fill="#e6eaf7"/>`],
  porte: ['#1b2a86', `<path d="M20,10 H44 V56 H20 Z" fill="${SUN}"/><path d="M44,56 L60,64 H6 L20,56 Z" fill="${SUN}" opacity="0.45"/><path d="M20,10 L36,16 V60 L20,56 Z" fill="${RED}"/><circle cx="32" cy="38" r="2.200" fill="${SUN}"/>` + lines('M18,56 V8 H46 V56', '#e0a868', 4)],
  priere: ['#7c3aed', `<path d="M14,64 L18,42 Q32,32 46,42 L50,64 Z" fill="${SUN}"/><circle cx="32" cy="24" r="14" fill="${SKIN[1]}"/><path d="M18,23 Q17,8 32,8 Q47,8 46,23 Q40,15 32,15 Q24,15 18,23 Z" fill="#1b1b1b"/>` + lines('M23,25 q3,2.600 6,0 M35,25 q3,2.600 6,0 M28,31 q4,3 8,0', INK, 1.900) + `<path d="M32,40 Q38,46 37,58 H27 Q26,46 32,40 Z" fill="${SKIN[2]}"/>` + lines('M32,42 V58', SKIN[0], 1.600)],
  seul: ['#c9d6ff', `<ellipse cx="32" cy="55" rx="17" ry="4" fill="#8791c8"/>` + kid(32, 55, 0.92, '#2b6fe0', SKIN[1], '#1b1b1b', 'hush')],
  silence: ['#8fd0ff', face(32, 31, 21, SKIN[2], '#3e2410', 'hush') + `<rect x="28.500" y="34" width="7" height="22" rx="3.500" fill="${SKIN[3]}" stroke="${SKIN[0]}" stroke-width="1.200"/><path d="M20,64 Q20,50 32,50 Q44,50 44,64 Z" fill="${SKIN[3]}" stroke="${SKIN[0]}" stroke-width="1.200"/>`],
  soleil: ['#5bb8ff', Array.from({ length: 12 }, (_, i) => `<rect x="30" y="3" width="4" height="12" rx="2" fill="#ff9f1c" transform="rotate(${i * 30} 32 32)"/>`).join('') + `<circle cx="32" cy="32" r="15" fill="${SUN}"/><circle cx="27" cy="30" r="1.900" fill="${INK}"/><circle cx="37" cy="30" r="1.900" fill="${INK}"/>` + lines('M26,36 Q32,41 38,36', INK, 2)],
  talent: ['#0b7285', `<path d="M30,12 Q56,12 56,32 Q56,42 46,41 Q38,40 39,47 Q40,54 30,54 Q8,54 8,33 Q8,12 30,12 Z" fill="#ffe2b8"/><circle cx="21" cy="25" r="5" fill="${RED}"/><circle cx="35" cy="21" r="5" fill="#2b6fe0"/><circle cx="47" cy="30" r="4.500" fill="${GOLD}"/><circle cx="18" cy="39" r="5" fill="#0f9d58"/>` + lines('M52,8 L32,40', '#8a4b16', 4) + `<path d="M35,35 L29,45 L30,36 Z" fill="${RED}" stroke="${RED}" stroke-width="3" stroke-linejoin="round"/>`],
  temps: ['#c8102e', `<circle cx="32" cy="32" r="23" fill="#fff"/><circle cx="32" cy="32" r="23" fill="none" stroke="${GOLD}" stroke-width="4"/>` + [0, 90, 180, 270].map((a) => `<rect x="30.700" y="13" width="2.600" height="6" fill="${INK}" transform="rotate(${a} 32 32)"/>`).join('') + lines('M32,32 V20 M32,32 L41,37', INK, 4) + `<circle cx="32" cy="32" r="3" fill="${RED}"/>`],
  triste: ['#2b6fe0', yellowFace(lines('M23,45 Q32,36 41,45', INK, 3.200), lines('M18,22 Q22,18 27,20 M46,22 Q42,18 37,20', INK, 2.600)) + `<path d="M43,33 Q49,41 43,45 Q37,41 43,33 Z" fill="#8fd0ff" stroke="#1c7ed6" stroke-width="1.400"/>`],
  vent: ['#2b7bff', lines('M6,24 H36 Q46,24 46,16 Q46,9 39,9 Q33,9 33,14', '#fff', 4.500) + lines('M4,35 H48 Q58,35 58,44 Q58,51 51,51 Q45,51 45,46', '#fff', 4.500) + lines('M8,46 H28 Q35,46 35,52 Q35,57 30,57', '#cfe6ff', 4) + `<ellipse cx="55" cy="22" rx="6" ry="3" fill="#7ee08a" transform="rotate(-28 55 22)"/>`],
  voix: ['#ffd54a', face(27, 34, 18, SKIN[1], '#1b1b1b', 'sing') + lines('M49,28 Q53,35 49,43 M55,23 Q61,35 55,48', RED, 3.600)],
  yeux: ['#ffd1a8', [18, 46].map((x) => `<path d="M${x - 13},33 Q${x},17 ${x + 13},33 Q${x},48 ${x - 13},33 Z" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="32.500" r="6.500" fill="#7a4a2a"/><circle cx="${x}" cy="32.500" r="3" fill="${INK}"/><circle cx="${x + 2}" cy="30.500" r="1.500" fill="#fff"/>`).join('') + lines('M6,20 Q17,11 29,18 M35,18 Q47,11 58,20', '#3e2410', 3.500)],
};

export function picto(name: string): string {
  const p = PICTOS[name];
  if (!p) return '';
  return `<svg class="ill pic" viewBox="0 0 64 64" style="background:${p[0]}" aria-hidden="true" focusable="false">${p[1]}</svg>`;
}
