/**
 * Deterministic 3D noise used to synthesise planet textures entirely in the
 * browser. Sampling in 3D on the unit sphere keeps the maps seamless, which a
 * 2D texture projection cannot do.
 */

const PERM = new Uint8Array(512);

function seedPermutation(seed: number): void {
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;

  let s = seed >>> 0;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const tmp = p[i];
    p[i] = p[j];
    p[j] = tmp;
  }
  for (let i = 0; i < 512; i++) PERM[i] = p[i & 255];
}

seedPermutation(0x9e3779b9);

const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function grad(hash: number, x: number, y: number, z: number): number {
  const h = hash & 15;
  const u = h < 8 ? x : y;
  const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
  return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
}

/** Classic Perlin noise, range roughly [-1, 1]. */
export function perlin3(x: number, y: number, z: number): number {
  const fx = Math.floor(x);
  const fy = Math.floor(y);
  const fz = Math.floor(z);
  const X = fx & 255;
  const Y = fy & 255;
  const Z = fz & 255;

  const dx = x - fx;
  const dy = y - fy;
  const dz = z - fz;

  const u = fade(dx);
  const v = fade(dy);
  const w = fade(dz);

  const A = PERM[X] + Y;
  const AA = PERM[A] + Z;
  const AB = PERM[A + 1] + Z;
  const B = PERM[X + 1] + Y;
  const BA = PERM[B] + Z;
  const BB = PERM[B + 1] + Z;

  return lerp(
    lerp(
      lerp(grad(PERM[AA], dx, dy, dz), grad(PERM[BA], dx - 1, dy, dz), u),
      lerp(grad(PERM[AB], dx, dy - 1, dz), grad(PERM[BB], dx - 1, dy - 1, dz), u),
      v,
    ),
    lerp(
      lerp(grad(PERM[AA + 1], dx, dy, dz - 1), grad(PERM[BA + 1], dx - 1, dy, dz - 1), u),
      lerp(grad(PERM[AB + 1], dx, dy - 1, dz - 1), grad(PERM[BB + 1], dx - 1, dy - 1, dz - 1), u),
      v,
    ),
    w,
  );
}

/** Fractal Brownian motion built on Perlin noise. Returns roughly [-1, 1]. */
export function fbm3(
  x: number,
  y: number,
  z: number,
  octaves = 5,
  lacunarity = 2.03,
  gain = 0.5,
): number {
  let amplitude = 0.5;
  let frequency = 1;
  let sum = 0;
  let norm = 0;

  for (let i = 0; i < octaves; i++) {
    sum += amplitude * perlin3(x * frequency, y * frequency, z * frequency);
    norm += amplitude;
    amplitude *= gain;
    frequency *= lacunarity;
  }

  return norm > 0 ? sum / norm : 0;
}

/** Ridged variant — produces sharp crests, good for mountain chains. */
export function ridged3(x: number, y: number, z: number, octaves = 4): number {
  let amplitude = 0.5;
  let frequency = 1;
  let sum = 0;
  let norm = 0;

  for (let i = 0; i < octaves; i++) {
    const n = 1 - Math.abs(perlin3(x * frequency, y * frequency, z * frequency));
    sum += amplitude * n * n;
    norm += amplitude;
    amplitude *= 0.5;
    frequency *= 2.07;
  }

  return norm > 0 ? sum / norm : 0;
}

/** Small deterministic PRNG (mulberry32). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1e-6));
  return t * t * (3 - 2 * t);
};

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
