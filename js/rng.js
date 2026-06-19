/** Mulberry32 — deterministic, seedable PRNG */
export function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Box-Muller normal generator from uniform samples */
export function* normalGen(rng) {
  while (true) {
    const u1 = rng();
    const u2 = rng();
    const mag = Math.sqrt(-2 * Math.log(u1 + 1e-15));
    yield mag * Math.cos(2 * Math.PI * u2);
    yield mag * Math.sin(2 * Math.PI * u2);
  }
}
