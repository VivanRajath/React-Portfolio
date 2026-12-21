// A synthetic farmland scene and radar speckle, used to draw the SAR project images.
export const SIZE = 256;

// mulberry32: small seeded generator, so the same seed gives the same noise.
function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Field parcels (nearest-seed regions), a dark river, two roads and a few
// bright buildings, which is roughly what farmland looks like to a radar.
export function makeScene() {
  const rand = random(11);
  const fields = Array.from({ length: 26 }, () => ({
    x: rand() * SIZE,
    y: rand() * SIZE,
    v: 55 + rand() * 115,
  }));
  const scene = new Float32Array(SIZE * SIZE);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      let best = Infinity;
      let value = 0;
      for (const f of fields) {
        // Skewed distance gives long, angled parcels instead of round cells.
        const dx = x - f.x + (y - f.y) * 0.35;
        const dy = (y - f.y) * 1.5;
        const d = dx * dx + dy * dy;
        if (d < best) {
          best = d;
          value = f.v;
        }
      }
      const river = 70 + 34 * Math.sin(y / 38) + y * 0.32;
      if (Math.abs(x - river) < 8) value = 18;
      if (Math.abs(y - 0.45 * x - 92) < 1.6) value = 205;
      scene[y * SIZE + x] = value;
    }
  }
  for (let i = 0; i < 16; i++) {
    const bx = 175 + Math.floor(rand() * 60);
    const by = 30 + Math.floor(rand() * 50);
    for (let y = by; y < by + 4; y++) for (let x = bx; x < bx + 4; x++) scene[y * SIZE + x] = 240;
  }
  return scene;
}

// Multiplicative speckle: the mean of `looks` exponential draws (a gamma
// variable with mean 1 and variance 1/looks).
export function addSpeckle(scene, looks, seed) {
  const rand = random(seed);
  return scene.map((v) => {
    let sum = 0;
    for (let i = 0; i < looks; i++) sum -= Math.log(1 - rand());
    return (v * sum) / looks;
  });
}
