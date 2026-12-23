/** Mélange une liste, sans jamais la laisser dans l'ordre de départ (sinon il n'y a rien à ranger). */
export function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.length > 1 && a.every((v, i) => v === list[i]) ? shuffle(list) : a;
}
