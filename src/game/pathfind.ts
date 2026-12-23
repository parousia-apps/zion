
export interface Circle {
  x: number;
  z: number;
  r: number;
}

interface Point {
  x: number;
  z: number;
}

const CELL = 0.5;

export function findPath(solids: readonly Circle[], radius: number, clearance: number, from: Point, to: Point, stop: number): Point[] | null {
  const n = Math.ceil((radius * 2) / CELL) + 1;
  const toCell = (v: number) => Math.min(n - 1, Math.max(0, Math.round((v + radius) / CELL)));
  const toWorld = (i: number) => i * CELL - radius;

  const blocked = new Uint8Array(n * n);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const x = toWorld(i);
      const z = toWorld(j);
      if (Math.hypot(x, z) > radius - clearance) blocked[j * n + i] = 1;
    }
  }
  for (const s of solids) {
    // La cible elle-même (un personnage, la harpe sur son rocher) ne doit pas fermer l'arrivée.
    if (Math.hypot(s.x - to.x, s.z - to.z) < s.r + 0.5) continue;
    const r = s.r + clearance;
    for (let j = toCell(s.z - r); j <= toCell(s.z + r); j++) {
      for (let i = toCell(s.x - r); i <= toCell(s.x + r); i++) {
        if (Math.hypot(toWorld(i) - s.x, toWorld(j) - s.z) < r) blocked[j * n + i] = 1;
      }
    }
  }

  const start = nearestFree(blocked, n, toCell(from.x), toCell(from.z));
  if (start < 0) return null;
  const isGoal = (c: number) => Math.hypot(toWorld(c % n) - to.x, toWorld((c / n) | 0) - to.z) <= Math.max(stop, CELL);

  const g = new Float32Array(n * n).fill(Infinity);
  const came = new Int32Array(n * n).fill(-1);
  const closed = new Uint8Array(n * n);
  const heap = new MinHeap();
  const h = (c: number) => Math.hypot(toWorld(c % n) - to.x, toWorld((c / n) | 0) - to.z);
  g[start] = 0;
  heap.push(start, h(start));
  let goal = -1;
  while (heap.size) {
    const c = heap.pop();
    if (closed[c]) continue;
    closed[c] = 1;
    if (isGoal(c)) {
      goal = c;
      break;
    }
    const ci = c % n;
    const cj = (c / n) | 0;
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const i = ci + di;
        const j = cj + dj;
        if (i < 0 || j < 0 || i >= n || j >= n) continue;
        const k = j * n + i;
        if (blocked[k] || closed[k]) continue;
        if (di && dj && (blocked[cj * n + i] || blocked[j * n + ci])) continue;
        const cost = g[c] + (di && dj ? Math.SQRT2 : 1);
        if (cost < g[k]) {
          g[k] = cost;
          came[k] = c;
          heap.push(k, cost + h(k));
        }
      }
    }
  }
  if (goal < 0) return null;

  const cells: number[] = [];
  for (let c = goal; c >= 0; c = came[c]) cells.push(c);
  cells.reverse();
  const pts = cells.map((c) => ({ x: toWorld(c % n), z: toWorld((c / n) | 0) }));

  const clear = (a: Point, b: Point) => {
    const d = Math.hypot(b.x - a.x, b.z - a.z);
    const steps = Math.ceil(d / (CELL / 2));
    for (let s = 1; s < steps; s++) {
      const x = a.x + ((b.x - a.x) * s) / steps;
      const z = a.z + ((b.z - a.z) * s) / steps;
      if (blocked[toCell(z) * n + toCell(x)]) return false;
    }
    return true;
  };
  const out: Point[] = [];
  let cur: Point = from;
  let i = 0;
  while (i < pts.length - 1) {
    let far = i + 1;
    for (let k = pts.length - 1; k > i + 1; k--) {
      if (clear(cur, pts[k])) {
        far = k;
        break;
      }
    }
    out.push(pts[far]);
    cur = pts[far];
    i = far;
  }
  return out;
}

function nearestFree(blocked: Uint8Array, n: number, i0: number, j0: number): number {
  for (let r = 0; r < 12; r++) {
    for (let dj = -r; dj <= r; dj++) {
      for (let di = -r; di <= r; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
        const i = i0 + di;
        const j = j0 + dj;
        if (i >= 0 && j >= 0 && i < n && j < n && !blocked[j * n + i]) return j * n + i;
      }
    }
  }
  return -1;
}

class MinHeap {
  private items: number[] = [];
  private prio: number[] = [];

  get size(): number {
    return this.items.length;
  }

  push(item: number, p: number): void {
    const a = this.items;
    const q = this.prio;
    a.push(item);
    q.push(p);
    let i = a.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (q[parent] <= q[i]) break;
      [a[i], a[parent]] = [a[parent], a[i]];
      [q[i], q[parent]] = [q[parent], q[i]];
      i = parent;
    }
  }

  pop(): number {
    const a = this.items;
    const q = this.prio;
    const top = a[0];
    const lastA = a.pop()!;
    const lastQ = q.pop()!;
    if (a.length) {
      a[0] = lastA;
      q[0] = lastQ;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && q[l] < q[m]) m = l;
        if (r < a.length && q[r] < q[m]) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]];
        [q[i], q[m]] = [q[m], q[i]];
        i = m;
      }
    }
    return top;
  }
}
