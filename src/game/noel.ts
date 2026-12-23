import * as THREE from 'three';
import { halo } from './atmosphere';
import { createCharacter, type Character } from './characters';
import { buildProcedural, glow } from './procedural';
import { cloth, grass, stone, texturedMaterial, wood } from './textures';

/** userData.tick : World.update l'appelle à chaque image, sauf si les animations sont coupées. */

type Solids = [number, number, number][];

const lambert = (color: string, emissive?: string) => new THREE.MeshLambertMaterial({ color, emissive: emissive ?? '#000000' });

function mesh(geo: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

const straw = (rx = 1, ry = 1) => texturedMaterial(grass('#dfae4e'), rx, ry, { emissive: new THREE.Color('#4a3208') });

export function stable(): THREE.Group {
  const g = new THREE.Group();
  const planks = texturedMaterial(wood('#8b5a2b'), 2, 1);
  const lit = texturedMaterial(wood('#a86b34'), 2, 1.4, { emissive: new THREE.Color('#6b3d10') });
  const beam = texturedMaterial(wood('#5d3a1a'), 1, 2);
  const W = 2.15;
  const D = 1.25;
  const EAVE = 2.1;
  const RIDGE = 3.5;

  const back = new THREE.Shape();
  back.moveTo(-W, 0);
  back.lineTo(W, 0);
  back.lineTo(W, EAVE);
  back.lineTo(0, RIDGE - 0.1);
  back.lineTo(-W, EAVE);
  back.closePath();
  const backGeo = new THREE.ExtrudeGeometry(back, { depth: 0.1, bevelEnabled: false });
  g.add(mesh(backGeo, lit, 0, 0, -D));
  for (const side of [-1, 1]) {
    g.add(mesh(new THREE.BoxGeometry(0.1, 1.05, D * 1.7), planks, side * W, 0.52, -0.15));
    for (const z of [-D + 0.05, D]) g.add(mesh(new THREE.CylinderGeometry(0.1, 0.12, EAVE + 0.1, 7), beam, side * W, EAVE / 2, z));
    const len = Math.hypot(W + 0.45, RIDGE - EAVE + 0.3);
    const slope = mesh(new THREE.BoxGeometry(len, 0.2, D * 2 + 0.7), straw(3, 3), side * (W + 0.35) / 2, (RIDGE + EAVE) / 2 + 0.02, 0);
    slope.rotation.z = -side * Math.atan2(RIDGE - EAVE + 0.1, W + 0.2);
    g.add(slope);
    const edge = mesh(new THREE.BoxGeometry(len, 0.16, 0.12), beam, slope.position.x, slope.position.y - 0.08, D + 0.32);
    edge.rotation.z = slope.rotation.z;
    g.add(edge);
  }
  g.add(mesh(new THREE.BoxGeometry(W * 2, 0.13, 0.13), beam, 0, EAVE, D));
  const floor = mesh(new THREE.CircleGeometry(2.5, 24), straw(3, 3), 0, 0.04, 0.6);
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  g.add(floor);

  g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 4), beam, 0, RIDGE - 0.55, 0.2));
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.34, 8), glow('#ffd76a'));
  lamp.position.set(0, RIDGE - 1.1, 0.2);
  g.add(lamp);
  const warm = halo('#ffb347', 6.4, 0.75);
  warm.position.set(0, 1.9, 0.6);
  const core = halo('#ffd98a', 1.9, 0.9);
  core.position.copy(lamp.position);
  g.add(warm, core);

  g.userData.solids = [[-1.6, -0.9, 0.55], [-0.6, -0.9, 0.55], [0.6, -0.9, 0.55], [1.6, -0.9, 0.55], [-W, 0.4, 0.3], [W, 0.4, 0.3], [0, 0.6, 1.1]] as Solids;
  return g;
}

export function manger(): THREE.Group {
  const g = new THREE.Group();
  const w = texturedMaterial(wood('#9a6233'), 1, 1);
  for (const side of [-1, 1]) {
    const plank = mesh(new THREE.BoxGeometry(1.15, 0.42, 0.06), w, 0, 0.55, side * 0.3);
    plank.rotation.x = side * 0.45;
    g.add(plank);
    for (const lean of [-1, 1]) {
      const leg = mesh(new THREE.BoxGeometry(0.07, 0.75, 0.07), w, side * 0.5, 0.3, 0);
      leg.rotation.x = lean * 0.5;
      g.add(leg);
    }
  }
  const hay = mesh(new THREE.SphereGeometry(0.5, 12, 8), straw(2, 2), 0, 0.62, 0);
  hay.scale.set(1.1, 0.34, 0.62);
  g.add(hay);
  const swaddle = lambert('#fffdf5', '#8a7a55');
  const body = mesh(new THREE.CapsuleGeometry(0.15, 0.34, 4, 10), swaddle, 0.1, 0.83, 0.02);
  body.rotation.z = Math.PI / 2;
  body.rotation.y = 0.12;
  g.add(body);
  g.add(mesh(new THREE.SphereGeometry(0.15, 14, 10), lambert('#b87a4a', '#3a200c'), -0.3, 0.88, 0));
  const hood = mesh(new THREE.SphereGeometry(0.175, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), swaddle, -0.32, 0.88, 0);
  hood.rotation.z = Math.PI / 2.4;
  g.add(hood);
  const light = halo('#ffe9a8', 3.2, 0.7);
  light.position.set(0, 1, 0);
  g.add(light);
  g.userData.tick = (t: number) => light.scale.setScalar(3.2 + Math.sin(t * 1.6) * 0.25);
  g.userData.solids = [[0, 0, 0.55]] as Solids;
  return g;
}

const BULBS = ['#ff4d4d', '#ffd54a', '#3ddc84', '#5aa9ff', '#ff8ad4'];

export function garlands(): THREE.Group {
  const g = new THREE.Group();
  const pole = texturedMaterial(wood('#5d3a1a'), 1, 3);
  const posts: [number, number][] = [[-6.6, -1.7], [6.4, -1.9], [-6.6, 11.2], [6.6, 11.6], [14.6, 11.4]];
  const top = 3.7;
  for (const [x, z] of posts) {
    g.add(mesh(new THREE.CylinderGeometry(0.07, 0.1, top + 0.1, 7), pole, x, top / 2, z));
    g.add(mesh(new THREE.SphereGeometry(0.15, 10, 8), glow('#ffd54a'), x, top + 0.12, z));
  }
  const at = (i: number) => new THREE.Vector3(posts[i][0], top, posts[i][1]);
  const lines: [THREE.Vector3, THREE.Vector3][] = [
    [at(0), at(2)], [at(0), new THREE.Vector3(0, 4.6, -5.4)], [new THREE.Vector3(0, 4.6, -5.4), at(1)],
    [at(1), new THREE.Vector3(8.2, 3.3, 5)], [new THREE.Vector3(11.8, 3.3, 5), at(4)], [at(3), at(1)],
  ];
  const spots: THREE.Vector3[] = [];
  const rope = new THREE.LineBasicMaterial({ color: '#2a2350' });
  for (const [a, b] of lines) {
    const n = Math.max(5, Math.round(a.distanceTo(b) / 0.85));
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= n * 3; i++) {
      const k = i / (n * 3);
      const p = a.clone().lerp(b, k);
      p.y -= Math.sin(k * Math.PI) * 0.75;
      pts.push(p);
      if (i % 3 === 0 && i > 0 && i < n * 3) spots.push(p.clone().setY(p.y - 0.12));
    }
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), rope));
  }
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), spots.length);
  const haloGeo = new THREE.BufferGeometry().setFromPoints(spots);
  const colors: number[] = [];
  spots.forEach((p, i) => {
    const c = new THREE.Color(BULBS[i % BULBS.length]);
    bulbs.setMatrixAt(i, new THREE.Matrix4().makeTranslation(p.x, p.y, p.z));
    bulbs.setColorAt(i, c);
    colors.push(c.r, c.g, c.b);
  });
  bulbs.computeBoundingSphere();
  haloGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const glowMap = (halo('#ffffff', 1).material as THREE.SpriteMaterial).map;
  const shine = new THREE.Points(haloGeo, new THREE.PointsMaterial({ map: glowMap, size: 1.1, vertexColors: true, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
  g.add(bulbs, shine);
  g.userData.tick = (t: number) => ((shine.material as THREE.PointsMaterial).opacity = 0.6 + Math.sin(t * 2.2) * 0.25);
  g.userData.solids = posts.map(([x, z]) => [x, z, 0.16]) as Solids;
  return g;
}

function wing(side: number): THREE.Mesh {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.35, 0.75, 0.95, 1.05, 1.45, 0.85);
  s.bezierCurveTo(1.3, 0.62, 1.38, 0.5, 1.2, 0.4);
  s.bezierCurveTo(1.22, 0.18, 1.02, 0.16, 0.92, 0.02);
  s.bezierCurveTo(0.8, -0.22, 0.6, -0.12, 0.5, -0.3);
  s.bezierCurveTo(0.3, -0.42, 0.1, -0.3, 0, 0);
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 10), new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#9a8f6a', side: THREE.DoubleSide }));
  m.scale.x = side;
  m.position.set(side * 0.08, 1.15, -0.22);
  m.rotation.y = side * 0.35;
  return m;
}

export function angel(): { obj: THREE.Group; character: Character | null } {
  const g = new THREE.Group();
  const look = { base: 'woman' as const, tunic: '#ffffff', accent: '#ffd23f', hair: '#6b4423', skin: '#a8693a', height: 0.9 };
  const character = createCharacter(look);
  const body = new THREE.Group();
  body.add(character?.obj ?? buildProcedural('person', { look }));
  const wings = [wing(-1), wing(1)];
  body.add(...wings);
  const light = halo('#fff0b8', 4.6, 0.8);
  light.position.set(0, 1.1, -0.4);
  body.add(light);
  body.position.y = 3.75;
  g.add(body);
  g.userData.tick = (t: number) => {
    body.position.y = 3.75 + Math.sin(t * 1.3) * 0.12;
    wings.forEach((w, i) => (w.rotation.y = (i ? 1 : -1) * (0.35 + Math.sin(t * 2.6) * 0.16)));
  };
  return { obj: g, character };
}

function perchedDove(): THREE.Group {
  const g = new THREE.Group();
  const ball = (color: string, r: number, scale: [number, number, number], at: [number, number, number], tilt = 0) => {
    const m = mesh(new THREE.SphereGeometry(r, 12, 9), lambert(color, '#3a3f55'), ...at);
    m.scale.set(...scale);
    m.rotation.x = tilt;
    g.add(m);
  };
  ball('#ffffff', 0.2, [0.85, 0.85, 1.4], [0, 0, 0], -0.4);
  ball('#ffffff', 0.12, [1, 1, 1], [0, 0.24, 0.22]);
  ball('#d5dcec', 0.1, [1, 0.3, 2.1], [0, -0.15, -0.38], -0.3);
  for (const side of [-1, 1]) {
    ball('#d5dcec', 0.17, [0.3, 0.66, 1.5], [side * 0.15, 0, -0.08], -0.4);
    ball('#1b1b3a', 0.022, [1, 1, 1], [side * 0.095, 0.27, 0.28]);
  }
  const beak = mesh(new THREE.ConeGeometry(0.035, 0.1, 6), lambert('#ff9800'), 0, 0.22, 0.37);
  beak.rotation.x = Math.PI / 2;
  g.add(beak);
  return g;
}

export function doves(): THREE.Group {
  const g = new THREE.Group();
  const spots: [number, number, number, number][] = [[-0.8, 3.24, 0.5, 0.9], [-1.45, 2.86, 0.6, -0.3]];
  for (const [x, y, z, turn] of spots) {
    const d = perchedDove();
    d.scale.setScalar(1.35);
    d.position.set(x, y, z);
    d.rotation.y = turn;
    g.add(d);
  }
  return g;
}

export function candles(): THREE.Group {
  const g = new THREE.Group();
  const wax = lambert('#fff8e6', '#6b5a30');
  const flames: THREE.Sprite[] = [];
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.98 + (i / 6) * 1.04);
    const h = 0.34 + (i % 3) * 0.12;
    const x = Math.cos(a) * 1.75;
    const z = Math.sin(a) * 1.1;
    g.add(mesh(new THREE.CylinderGeometry(0.09, 0.1, h, 9), wax, x, h / 2, z));
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), glow('#ffcf5a'));
    flame.scale.y = 1.8;
    flame.position.set(x, h + 0.11, z);
    const light = halo('#ffb347', 1.1, 0.9);
    light.position.set(x, h + 0.14, z);
    flames.push(light);
    g.add(flame, light);
  }
  g.userData.tick = (t: number) => flames.forEach((f, i) => f.scale.setScalar(1.05 + Math.sin(t * 7 + i * 1.9) * 0.12));
  return g;
}

export function basket(): THREE.Group {
  const g = new THREE.Group();
  const weave = texturedMaterial(cloth('#b9823e', '#8f5f28'), 5, 2);
  g.add(mesh(new THREE.CylinderGeometry(0.46, 0.34, 0.36, 14, 1, true), weave, 0, 0.18, 0));
  (g.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.Material>).material.side = THREE.DoubleSide;
  const rim = mesh(new THREE.TorusGeometry(0.46, 0.04, 6, 20), lambert('#8f5f28'), 0, 0.36, 0);
  rim.rotation.x = Math.PI / 2;
  g.add(rim);
  const loaf = lambert('#d08a3e', '#2a1604');
  const loaves: [number, number, number][] = [[-0.16, 0.05, 0.4], [0.17, -0.07, -0.5], [0.02, 0.2, 1.4]];
  for (const [x, z, r] of loaves) {
    const b = mesh(new THREE.SphereGeometry(0.2, 12, 8), loaf, x, 0.41, z);
    b.scale.set(1.25, 0.7, 0.8);
    b.rotation.y = r;
    g.add(b);
  }
  const fruits: [string, number, number][] = [['#ff7a1a', -0.02, -0.24], ['#e53935', 0.29, 0.14], ['#ffb300', -0.3, -0.13]];
  for (const [c, x, z] of fruits) g.add(mesh(new THREE.SphereGeometry(0.1, 10, 8), lambert(c), x, 0.44, z));
  return g;
}

export function jug(): THREE.Group {
  const g = new THREE.Group();
  const clay = lambert('#b5562c', '#2a0f04');
  const profile = [[0.01, 0], [0.17, 0.02], [0.25, 0.2], [0.24, 0.36], [0.11, 0.52], [0.1, 0.62], [0.15, 0.68]].map(([x, y]) => new THREE.Vector2(x, y));
  const pot = mesh(new THREE.LatheGeometry(profile, 16), clay, -0.16, 0, 0);
  (pot.material as THREE.Material).side = THREE.DoubleSide;
  const handle = mesh(new THREE.TorusGeometry(0.13, 0.03, 6, 12, Math.PI), clay, -0.37, 0.44, 0);
  handle.rotation.z = Math.PI / 2;
  g.add(pot, handle);
  g.add(mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.16, 14), clay, 0.34, 0.08, 0.1));
  g.add(mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.02, 14), lambert('#58c4ff', '#0d3a5a'), 0.34, 0.165, 0.1));
  return g;
}

export function handLantern(): THREE.Group {
  const g = new THREE.Group();
  const metal = lambert('#6b4423', '#1c0f04');
  g.add(mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.07, 10), metal, 0, 0.04, 0));
  const flame = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.36, 10), glow('#ffd76a'));
  flame.position.y = 0.26;
  g.add(flame);
  g.add(mesh(new THREE.ConeGeometry(0.22, 0.18, 10), metal, 0, 0.53, 0));
  const ring = mesh(new THREE.TorusGeometry(0.09, 0.02, 6, 14), metal, 0, 0.68, 0);
  g.add(ring);
  const light = halo('#ffb347', 1.9, 0.85);
  light.position.y = 0.3;
  g.add(light);
  return g;
}

export function blanket(color = '#c8102e'): THREE.Group {
  const g = new THREE.Group();
  const fabric = texturedMaterial(cloth(color, '#ffd54a'), 2, 1);
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.BoxGeometry(0.78 - i * 0.03, 0.11, 0.55 - i * 0.02), fabric, 0, 0.06 + i * 0.12, 0));
  return g;
}

export function memorial(): THREE.Group {
  const g = new THREE.Group();
  const rows: [number, number, number][] = [[5, 0.24, 0.62], [4, 0.64, 0.47], [2, 1.02, 0.24], [1, 1.38, 0]];
  let n = 0;
  for (const [count, y, r] of rows) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + y;
      const m = mesh(new THREE.IcosahedronGeometry(0.29, 1), texturedMaterial(stone(n % 2 ? '#d9ccb6' : '#bfae94'), 1, 1), Math.cos(a) * r, y, Math.sin(a) * r);
      m.scale.set(1.1, 0.78, 0.95);
      m.rotation.set(n, n * 1.7, 0);
      g.add(m);
      n++;
    }
  }
  const light = halo('#ffe28a', 3.2, 0.4);
  light.position.y = 1;
  g.add(light);
  g.userData.solids = [[0, 0, 0.85]] as Solids;
  return g;
}

let glint: THREE.CanvasTexture | null = null;

export function spot(): THREE.Group {
  if (!glint) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.translate(64, 64);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 ? 11 : 58;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = '#fffbe6';
    ctx.shadowColor = '#ffd54a';
    ctx.shadowBlur = 14;
    ctx.fill();
    glint = new THREE.CanvasTexture(c);
    glint.colorSpace = THREE.SRGBColorSpace;
  }
  const g = new THREE.Group();
  const star = new THREE.Sprite(new THREE.SpriteMaterial({ map: glint, transparent: true, depthWrite: false, depthTest: false, fog: false }));
  star.position.y = 2.2;
  star.scale.setScalar(1.05);
  const light = halo('#ffd54a', 2.4, 0.55);
  light.position.y = 2.2;
  g.add(light, star);
  g.userData.tick = (t: number) => {
    star.scale.setScalar(0.95 + Math.sin(t * 3) * 0.2);
    star.material.rotation = Math.sin(t * 1.1) * 0.25;
  };
  return g;
}
