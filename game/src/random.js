// Deterministic mulberry32 PRNG and seeded rain/mote particle builders.
// Keeps interactive sessions and ?shot= renders completely reproducible.

export function createRandom(seed) {
  let a = (seed | 0) || 1;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildRainDrops(random, count = 72) {
  const drops = [];
  for (let i = 0; i < count; i += 1) {
    drops.push({
      x: random(),
      y: random(),
      len: 14 + random() * 20,
      speed: 0.75 + random() * 0.65,
      alpha: 0.25 + random() * 0.4,
    });
  }
  return drops;
}

export function buildDustMotes(random, count = 28) {
  const motes = [];
  for (let i = 0; i < count; i += 1) {
    motes.push({
      x: 240 + random() * 800,
      y: 110 + random() * 340,
      r: 1.2 + random() * 2.2,
      phase: random() * Math.PI * 2,
      speed: 0.6 + random() * 0.8,
      drift: 6 + random() * 12,
    });
  }
  return motes;
}
