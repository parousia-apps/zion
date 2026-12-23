import { season } from '../core/season';
import { shuffle } from '../core/shuffle';
import { $, currentScreen, onScreen } from './dom';
import { noelStar } from './drawing';
import { creche, mage } from './noelScenes';

interface Flake {
  x: number;
  y: number;
  /** Distance : 0 = loin (petit, lent), 1 = tout près. */
  z: number;
  phase: number;
}

interface Comfort {
  reduceMotion: boolean;
  highContrast: boolean;
  lowQuality: boolean;
}

const STEP = 6;
const PILE = { start: 7, max: 20 };
const calmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

export class Christmas {
  private readonly snow = document.createElement('canvas');
  private readonly garland = document.createElement('div');
  private readonly g = this.snow.getContext('2d')!;
  private readonly crystal = drawCrystal();
  private flakes: Flake[] = [];
  private pile = new Float32Array(0);
  private width = 0;
  private height = 0;
  private garlandWidth = 0;
  private frame = 0;
  private last = 0;

  constructor(private readonly comfort: Comfort) {
    this.snow.className = 'noel-snow';
    this.garland.className = 'noel-garland';
    for (const el of [this.snow, this.garland]) el.setAttribute('aria-hidden', 'true');
    onScreen(() => this.refresh());
    window.addEventListener('resize', () => this.refresh());
    calmQuery.addEventListener('change', () => this.refresh());
    document.addEventListener('visibilitychange', () => this.refresh());
    window.setInterval(() => this.on !== document.documentElement.classList.contains('noel') && this.refresh(), 20000);
  }

  private get on(): boolean {
    return !!season() && !this.comfort.highContrast;
  }

  refresh(): void {
    cancelAnimationFrame(this.frame);
    document.documentElement.classList.toggle('noel', this.on);
    const id = currentScreen();
    const playing = id === 'screen-game';
    const scene = $('noel-scene');
    if (!this.on) {
      this.snow.remove();
      this.garland.remove();
      scene.innerHTML = '';
      return;
    }
    const screen = $(id);
    if (this.snow.parentElement !== screen) screen.prepend(this.snow);
    if (playing) this.garland.remove();
    else if (this.garland.parentElement !== screen) screen.prepend(this.garland);
    if (id === 'screen-title' && !scene.innerHTML) scene.innerHTML = nativityScene();

    this.snow.hidden = playing && this.comfort.lowQuality;
    this.measure(playing);
    if (this.snow.hidden || document.hidden) return;
    this.last = 0;
    if (this.comfort.reduceMotion || calmQuery.matches) this.draw(0, playing);
    else this.frame = requestAnimationFrame((time) => this.loop(time, playing));
  }

  private measure(playing: boolean): void {
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    if (!playing && width !== this.garlandWidth) {
      this.garlandWidth = width;
      this.garland.innerHTML = drawGarland(width);
    }
    const density = Math.min(width * height, 1_300_000) / (playing ? 13000 : 6500);
    const count = Math.round(this.comfort.lowQuality ? density / 2 : density);
    if (width !== this.width || height !== this.height) {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      this.snow.width = Math.round(width * ratio);
      this.snow.height = Math.round(height * ratio);
      this.g.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (width !== this.width) {
        this.flakes = [];
        this.pile = new Float32Array(Math.ceil(width / STEP) + 1).map((_, i) => PILE.start + Math.sin(i * 0.19) * 2.4 + Math.sin(i * 0.07 + 1) * 2);
      }
      this.width = width;
      this.height = height;
    }
    while (this.flakes.length < count) this.flakes.push({ x: Math.random() * width, y: Math.random() * height, z: Math.random(), phase: Math.random() * 7 });
    this.flakes.length = count;
  }

  private loop(time: number, playing: boolean): void {
    const dt = this.last ? Math.min((time - this.last) / 1000, 0.05) : 0;
    this.last = time;
    const wind = Math.sin(time / 7000) * 16 + Math.sin(time / 2600) * 6;
    for (const f of this.flakes) {
      f.y += (24 + f.z * 52) * dt;
      f.x += (wind * (0.4 + f.z) + Math.sin(time / 900 + f.phase) * 12) * dt;
      if (f.x < -12) f.x += this.width + 24;
      if (f.x > this.width + 12) f.x -= this.width + 24;
      const at = Math.min(this.pile.length - 1, Math.max(0, Math.round(f.x / STEP)));
      if (f.y < this.height - (playing ? -10 : this.pile[at])) continue;
      if (!playing) this.settle(at, f.z);
      f.y = -12;
      f.x = Math.random() * this.width;
    }
    this.draw(time, playing);
    this.frame = requestAnimationFrame((next) => this.loop(next, playing));
  }

  private settle(at: number, size: number): void {
    for (let k = -3; k <= 3; k++) {
      const i = at + k;
      if (i < 0 || i >= this.pile.length) continue;
      this.pile[i] = Math.min(PILE.max, this.pile[i] + (0.35 + size * 0.5) * (1 - Math.abs(k) / 4));
    }
  }

  private draw(time: number, playing: boolean): void {
    const { g } = this;
    g.clearRect(0, 0, this.width, this.height);
    g.fillStyle = '#fff';
    for (const f of this.flakes) {
      if (f.z > 0.86) {
        g.save();
        g.translate(f.x, f.y);
        g.rotate(f.phase + time / 2600);
        g.globalAlpha = 0.95;
        g.drawImage(this.crystal, -9, -9, 18, 18);
        g.restore();
        continue;
      }
      g.globalAlpha = 0.45 + f.z * 0.5;
      g.beginPath();
      g.arc(f.x, f.y, 1 + f.z * 2.6, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    if (playing) return;
    g.fillStyle = '#e8eeff';
    g.beginPath();
    g.moveTo(0, this.height);
    this.pile.forEach((h, i) => g.lineTo(i * STEP, this.height - h));
    g.lineTo(this.width, this.height);
    g.fill();
  }
}

function drawCrystal(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 54;
  const g = c.getContext('2d')!;
  g.translate(27, 27);
  g.strokeStyle = '#fff';
  g.lineCap = 'round';
  g.lineWidth = 3.4;
  for (let i = 0; i < 6; i++) {
    g.rotate(Math.PI / 3);
    g.stroke(new Path2D('M0,0 V-23 M0,-13 L-6,-19 M0,-13 L6,-19'));
  }
  return c;
}

const GREENS = ['#0b5a34', '#138a4c', '#2fb56a'];
const LIGHTS = ['#ffd54a', '#ff6b5e', '#ffffff', '#6fc3ff'];
const BALLS = ['#d8142f', '#f2b705', '#2b4bff'];

type Point = { x: number; y: number };

/** Une branche de sapin le long d'une courbe : des aiguilles, puis des lumières et des boules. */
function branch(at: (t: number) => Point, length: number, first: number, balls: number[]): string {
  const needles = GREENS.map(() => '');
  const steps = Math.round(length / 2.4);
  for (let i = 0; i <= steps; i++) {
    const p = at(i / steps);
    GREENS.forEach((_, k) => {
      const a = Math.random() * Math.PI * 2;
      const r = 8 + Math.random() * 8;
      needles[k] += `M${p.x.toFixed(1)},${p.y.toFixed(1)}l${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r * 0.85 + 2).toFixed(1)}`;
    });
  }
  const colors = shuffle(LIGHTS);
  const count = Math.max(4, Math.round(length / 34));
  const lights = Array.from({ length: count }, (_, i) => {
    const p = at((i + 0.5) / count);
    const y = p.y + (i % 2 ? 7 : -1);
    const c = colors[i % colors.length];
    return `<g class="noel-light" style="--i:${(first + i) % 4}"><circle cx="${p.x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="${c}" opacity="0.32"/><circle cx="${p.x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="${c}"/></g>`;
  }).join('');
  const hang = balls.map((t, i) => {
    const p = at(t);
    const r = i % 2 ? 7 : 9;
    return `<g transform="translate(${p.x.toFixed(1)} ${(p.y + 9).toFixed(1)})"><g class="noel-ball" style="--i:${(first + i) % 4}"><path d="M0,-6 V3" stroke="#ffe9a8" stroke-width="1.6"/><rect x="-2.6" y="1" width="5.2" height="4" rx="1" fill="#ffe9a8"/><circle cy="${4 + r}" r="${r}" fill="${BALLS[(first + i) % BALLS.length]}"/><circle cx="${-r * 0.35}" cy="${4 + r * 0.6}" r="${r * 0.25}" fill="#fff" opacity="0.85"/></g></g>`;
  });
  return needles.map((d, k) => `<path d="${d}" stroke="${GREENS[k]}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`).join('') + hang.join('') + lights;
}

const bow = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})" fill="#d8142f" stroke="#8f0a1d" stroke-width="1.2" stroke-linejoin="round"><path d="M-2,2 L-11,22 L-4,19 L0,25 L2,4 Z"/><path d="M2,2 L11,22 L4,19 L0,25 L-2,4 Z"/><path d="M0,0 Q-16,-15 -19,-3 Q-19,10 0,2 Z"/><path d="M0,0 Q16,-15 19,-3 Q19,10 0,2 Z"/><circle r="5" cy="1" fill="#f2b705" stroke="#a97a00"/></g>`;

function drawGarland(width: number): string {
  const swags = Math.max(2, Math.round(width / 230));
  const span = width / swags;
  const sag = width < 700 ? 20 : 30;
  let out = '';
  for (let i = 0; i < swags; i++) {
    const curve = (t: number) => ({ x: (i + t) * span, y: 8 + sag * 4 * t * (1 - t) });
    out += `<g class="noel-swag" style="--i:${i % 4};transform-origin:${((i + 0.5) * span).toFixed(0)}px 0">${branch(curve, span * 1.05, i, [0.26, 0.5, 0.74])}</g>`;
  }
  if (width >= 900) {
    for (const x of [6, width - 6]) {
      const drop = (t: number) => ({ x: x + Math.sin(t * 5) * 5 * (x < 20 ? 1 : -1), y: 4 + t * 150 });
      out += branch(drop, 150, x < 20 ? 0 : 2, [0.42, 0.96]);
    }
  }
  for (let i = 0; i <= swags; i++) {
    if (i > 0 && i < swags) out += i % 2 ? bow(i * span, 12) : noelStar(i * span, 16, 1.25);
  }
  return `<svg width="${width}" height="190" viewBox="0 0 ${width} 190">${out}</svg>`;
}

function fir(x: number, y: number, s: number): string {
  const tier = (top: number, w: number, h: number, c: string) => `<path d="M0,${top} L${w},${top + h} Q${w * 0.5},${top + h - 5} 0,${top + h + 3} Q${-w * 0.5},${top + h - 5} ${-w},${top + h} Z" fill="${c}"/>`;
  const cap = (top: number, w: number) => `<path d="M0,${top} L${w},${top + w * 1.25} Q${w * 0.55},${top + w * 0.95} ${w * 0.2},${top + w * 1.3} Q${-w * 0.2},${top + w * 0.9} ${-w * 0.5},${top + w * 1.25} Q${-w * 0.8},${top + w} ${-w},${top + w * 1.25} Z" fill="#fff"/>`;
  const balls = [[-9, -66], [10, -60], [-17, -36], [2, -42], [19, -33], [-25, -12], [-6, -16], [13, -11], [28, -10]];
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-8" width="10" height="12" fill="#6b3f1d"/>
    ${tier(-58, 38, 54, '#0b5a34')}${tier(-80, 29, 50, '#107543')}${tier(-100, 19, 42, '#18965a')}${cap(-100, 9)}
    ${balls.map(([bx, by], i) => `<g class="noel-light" style="--i:${i % 4}"><circle cx="${bx}" cy="${by}" r="7" fill="${LIGHTS[i % 4]}" opacity="0.3"/><circle cx="${bx}" cy="${by}" r="3" fill="${LIGHTS[i % 4]}"/></g>`).join('')}
    ${noelStar(0, -103, 0.7)}
    <g stroke-linejoin="round"><rect x="24" y="-13" width="20" height="16" fill="#d8142f"/><path d="M34,-13 V3 M24,-5 H44" stroke="#ffd54a" stroke-width="3"/><path d="M34,-13 q-9,-9 -8,-1 z m0,0 q9,-9 8,-1 z" fill="#ffd54a"/><rect x="-42" y="-9" width="17" height="12" fill="#2b4bff"/><path d="M-33.500,-9 V3" stroke="#fff" stroke-width="3"/></g></g>`;
}

/** Sur la colline de l'accueil : les mages marchent vers la crèche, sous l'étoile. */
function nativityScene(): string {
  const snowOn = (roofs: number[][]) => roofs.map(([x, y, w]) => `<path d="M${x - 3},${y + 5} Q${x - 2},${y - 5} ${x + w * 0.3},${y - 5} T${x + w * 0.7},${y - 4} T${x + w + 3},${y + 5} Q${x + w * 0.75},${y + 1} ${x + w * 0.5},${y + 6} T${x - 3},${y + 5} Z" fill="#fff"/>`).join('');
  return `<g class="noel-roofs">${snowOn([[300, 200, 90], [410, 185, 70], [700, 195, 80], [800, 180, 95]])}</g>
    <g class="noel-tower">${snowOn([[535, 58, 22], [567, 58, 22], [600, 58, 22], [633, 58, 22]])}</g>
    <path d="M0,330 C260,290 420,350 640,320 C860,290 1020,340 1200,310 L1200,400 L0,400 Z" fill="#3d4fae"/>
    <path d="M0,330 C260,290 420,350 640,320 C860,290 1020,340 1200,310 L1200,319 C1020,352 860,302 640,331 C420,362 260,302 0,342 Z" fill="#fff"/>
    <g class="noel-creche"><path class="noel-beam" d="M872,96 L888,96 L960,352 L800,352 Z" fill="#ffe28a"/>
    <g class="noel-star">${noelStar(880, 84, 3)}</g>${creche(880, 366, 1.35)}</g>
    ${fir(262, 352, 1.15)}
    ${[640, 545, 450].map((x, i) => `<g class="noel-walk"><g class="noel-step" style="--i:${i}">${mage(x, 376 + (i % 2) * 6, 1.05, i)}</g></g>`).join('')}`;
}
