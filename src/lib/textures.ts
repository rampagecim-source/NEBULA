import * as THREE from "three";
import { clamp01, fbm3, mix, mulberry32, perlin3, smoothstep } from "./noise";
import type { PlanetId } from "./planets";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export interface PlanetTextures {
  map: THREE.Texture;
  bump: THREE.Texture;
  clouds?: THREE.Texture;
}

interface ShadeCtx {
  x: number;
  y: number;
  z: number;
  lat: number;
  lon: number;
  u: number;
  v: number;
  r: number;
  g: number;
  b: number;
  h: number;
}

type Shade = (c: ShadeCtx) => void;

/* -------------------------------------------------------------------------- */
/*  Small helpers                                                             */
/* -------------------------------------------------------------------------- */

type Stop = [number, number, number, number];

function ramp(stops: Stop[], t: number, c: ShadeCtx): void {
  const x = clamp01(t);
  let i = 0;
  while (i < stops.length - 2 && x > stops[i + 1][0]) i++;
  const a = stops[i];
  const b = stops[i + 1];
  const span = b[0] - a[0] || 1e-6;
  const k = clamp01((x - a[0]) / span);
  c.r = a[1] + (b[1] - a[1]) * k;
  c.g = a[2] + (b[2] - a[2]) * k;
  c.b = a[3] + (b[3] - a[3]) * k;
}

/** Wrap-safe horizontal distance between two UV coordinates. */
function uDist(u: number, u0: number): number {
  const d = Math.abs(u - u0) % 1;
  return d > 0.5 ? 1 - d : d;
}

/* -------------------------------------------------------------------------- */
/*  Per-planet surface shaders                                                */
/* -------------------------------------------------------------------------- */

const MERCURY: Shade = (c) => {
  const n = fbm3(c.x * 2.6, c.y * 2.6, c.z * 2.6, 4);
  const d = fbm3(c.x * 9.5 + 4, c.y * 9.5, c.z * 9.5, 3);
  const t = clamp01(0.5 + n * 0.62 + d * 0.16);
  c.r = mix(52, 168, t);
  c.g = mix(48, 160, t);
  c.b = mix(46, 150, t);
  // faint warm tint in the older highlands
  c.r += n * 8;
  c.h = clamp01(0.45 + n * 0.5 + d * 0.2);
};

const VENUS: Shade = (c) => {
  const warp = fbm3(c.x * 3.4 + 7, c.y * 3.4, c.z * 3.4, 3);
  const swirl = fbm3(
    c.x * 1.7 + warp * 1.4,
    c.y * 2.1,
    c.z * 1.7 + warp * 1.4,
    5,
  );
  const band = Math.sin(c.lat * 6.5 + swirl * 3.2) * 0.5 + 0.5;
  const t = clamp01(0.35 + band * 0.35 + swirl * 0.42);
  ramp(
    [
      [0, 168, 124, 58],
      [0.35, 214, 176, 108],
      [0.62, 240, 216, 160],
      [1, 250, 238, 198],
    ],
    t,
    c,
  );
  c.h = clamp01(0.5 + swirl * 0.35);
};

const EARTH: Shade = (c) => {
  const cont = fbm3(c.x * 1.55 + 3, c.y * 1.55, c.z * 1.55, 6);
  const detail = fbm3(c.x * 7.5, c.y * 7.5, c.z * 7.5, 4);
  const ridge = Math.abs(fbm3(c.x * 3.4 + 11, c.y * 3.4, c.z * 3.4, 4));
  const elev = cont + detail * 0.16;

  const latAbs = Math.abs(c.lat) / (Math.PI / 2);
  const seaLevel = 0.052;

  if (elev < seaLevel) {
    const depth = clamp01((seaLevel - elev) / 0.42);
    const shallow = Math.pow(1 - depth, 2.1);
    c.r = mix(4, 32, shallow);
    c.g = mix(24, 126, shallow);
    c.b = mix(62, 168, shallow);
    c.h = 0.12 + depth * 0.1;
    return;
  }

  const land = clamp01((elev - seaLevel) / 0.4);
  // Dry belts sit around ±25°, the classic desert latitudes.
  const aridity = smoothstep(0.1, 0.32, latAbs) * (1 - smoothstep(0.44, 0.62, latAbs));
  const desert = clamp01(aridity * 1.15 + detail * 0.35 - 0.28);

  const lush: Stop[] = [
    [0, 92, 118, 58],
    [0.35, 52, 104, 48],
    [0.7, 40, 82, 40],
    [1, 96, 96, 66],
  ];
  ramp(lush, land + ridge * 0.35, c);

  c.r = mix(c.r, 196, desert * 0.72);
  c.g = mix(c.g, 168, desert * 0.72);
  c.b = mix(c.b, 116, desert * 0.72);

  // Rocky peaks and snow above the tree line.
  const snow = smoothstep(0.72, 0.94, land + ridge * 0.3) * (0.4 + latAbs * 0.9);
  c.r = mix(c.r, 236, clamp01(snow));
  c.g = mix(c.g, 242, clamp01(snow));
  c.b = mix(c.b, 250, clamp01(snow));

  // Polar ice caps.
  const ice = smoothstep(0.86, 0.97, latAbs + detail * 0.06);
  c.r = mix(c.r, 244, ice);
  c.g = mix(c.g, 248, ice);
  c.b = mix(c.b, 255, ice);

  c.h = clamp01(0.3 + land * 0.7);
};

const MARS: Shade = (c) => {
  const n = fbm3(c.x * 2.3, c.y * 2.3, c.z * 2.3, 5);
  const d = fbm3(c.x * 8.0 + 6, c.y * 8.0, c.z * 8.0, 3);
  const t = clamp01(0.48 + n * 0.55 + d * 0.2);
  ramp(
    [
      [0, 88, 44, 30],
      [0.32, 142, 66, 40],
      [0.58, 178, 92, 56],
      [0.8, 208, 126, 84],
      [1, 226, 168, 126],
    ],
    t,
    c,
  );

  // Dark basaltic seas.
  const dark = smoothstep(0.25, -0.15, n);
  c.r = mix(c.r, 74, dark * 0.55);
  c.g = mix(c.g, 44, dark * 0.55);
  c.b = mix(c.b, 34, dark * 0.55);

  const latAbs = Math.abs(c.lat) / (Math.PI / 2);
  const ice = smoothstep(0.86, 0.95, latAbs + d * 0.04);
  c.r = mix(c.r, 240, ice);
  c.g = mix(c.g, 238, ice);
  c.b = mix(c.b, 232, ice);

  c.h = clamp01(0.4 + n * 0.5 + d * 0.2);
};

const JUPITER: Shade = (c) => {
  const warp = fbm3(c.x * 1.15, c.y * 3.1, c.z * 1.15, 4);
  const fine = fbm3(c.x * 6.0, c.y * 12.0, c.z * 6.0, 3);
  const band = Math.sin(c.lat * 13.5 + warp * 2.6 + Math.sin(c.lat * 4.2) * 1.4);
  const t = clamp01(0.5 + band * 0.42 + fine * 0.22);

  ramp(
    [
      [0, 118, 82, 62],
      [0.22, 168, 122, 88],
      [0.45, 214, 182, 142],
      [0.68, 236, 216, 182],
      [0.86, 206, 164, 118],
      [1, 244, 230, 204],
    ],
    t,
    c,
  );

  // The Great Red Spot — an elliptical vortex in the southern hemisphere.
  const du = uDist(c.u, 0.62) / 0.075;
  const dv = (c.v - 0.63) / 0.038;
  const spot = 1 - clamp01(Math.sqrt(du * du + dv * dv));
  if (spot > 0) {
    const swirl = smoothstep(0, 1, spot);
    c.r = mix(c.r, 176, swirl * 0.9);
    c.g = mix(c.g, 84, swirl * 0.9);
    c.b = mix(c.b, 58, swirl * 0.9);
  }

  c.h = clamp01(0.5 + band * 0.22 + fine * 0.1);
};

const SATURN: Shade = (c) => {
  const warp = fbm3(c.x * 1.3 + 2, c.y * 2.6, c.z * 1.3, 4);
  const fine = fbm3(c.x * 5.5, c.y * 9.0, c.z * 5.5, 3);
  const band = Math.sin(c.lat * 9.5 + warp * 1.9);
  const t = clamp01(0.55 + band * 0.28 + fine * 0.2);

  ramp(
    [
      [0, 176, 148, 96],
      [0.3, 216, 192, 138],
      [0.55, 238, 220, 176],
      [0.78, 246, 234, 200],
      [1, 226, 206, 160],
    ],
    t,
    c,
  );

  // Subtle polar hexagon shading.
  const polar = smoothstep(0.72, 0.95, Math.abs(c.lat) / (Math.PI / 2));
  c.r = mix(c.r, 150, polar * 0.35);
  c.g = mix(c.g, 140, polar * 0.35);
  c.b = mix(c.b, 120, polar * 0.35);

  c.h = clamp01(0.5 + band * 0.12 + fine * 0.08);
};

const URANUS: Shade = (c) => {
  const band = Math.sin(c.lat * 5.0 + fbm3(c.x, c.y * 1.6, c.z, 3) * 1.4);
  const t = clamp01(0.55 + band * 0.1 + fbm3(c.x * 3, c.y * 3, c.z * 3, 4) * 0.18);

  ramp(
    [
      [0, 118, 196, 200],
      [0.4, 148, 216, 218],
      [0.7, 172, 232, 234],
      [1, 196, 244, 244],
    ],
    t,
    c,
  );

  const polar = smoothstep(0.65, 0.98, Math.abs(c.lat) / (Math.PI / 2));
  c.r = mix(c.r, 200, polar * 0.3);
  c.g = mix(c.g, 236, polar * 0.3);
  c.b = mix(c.b, 240, polar * 0.3);

  c.h = 0.5;
};

const NEPTUNE: Shade = (c) => {
  const warp = fbm3(c.x * 1.2 + 5, c.y * 2.8, c.z * 1.2, 4);
  const fine = fbm3(c.x * 6.5, c.y * 7.5, c.z * 6.5, 3);
  const band = Math.sin(c.lat * 8.5 + warp * 2.2);
  const t = clamp01(0.5 + band * 0.26 + fine * 0.2);

  ramp(
    [
      [0, 20, 44, 108],
      [0.3, 34, 72, 168],
      [0.55, 58, 104, 206],
      [0.78, 86, 136, 226],
      [1, 128, 172, 240],
    ],
    t,
    c,
  );

  // Dark storm oval, similar to the Great Dark Spot seen by Voyager 2.
  const du = uDist(c.u, 0.28) / 0.06;
  const dv = (c.v - 0.6) / 0.03;
  const spot = 1 - clamp01(Math.sqrt(du * du + dv * dv));
  if (spot > 0) {
    const swirl = smoothstep(0, 1, spot);
    c.r = mix(c.r, 12, swirl * 0.7);
    c.g = mix(c.g, 32, swirl * 0.7);
    c.b = mix(c.b, 92, swirl * 0.7);
  }

  // High-altitude methane cirrus streaks.
  const streak = smoothstep(0.55, 0.9, fine + band * 0.4);
  c.r = mix(c.r, 216, streak * 0.5);
  c.g = mix(c.g, 230, streak * 0.5);
  c.b = mix(c.b, 255, streak * 0.5);

  c.h = clamp01(0.5 + band * 0.15 + fine * 0.1);
};

const SHADERS: Record<PlanetId, Shade> = {
  mercury: MERCURY,
  venus: VENUS,
  earth: EARTH,
  mars: MARS,
  jupiter: JUPITER,
  saturn: SATURN,
  uranus: URANUS,
  neptune: NEPTUNE,
};

/* -------------------------------------------------------------------------- */
/*  Texture builder                                                           */
/* -------------------------------------------------------------------------- */

const BASE_W = 512;
const BASE_H = 256;
const OUT_SCALE = 2;

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

function drawCraters(canvas: HTMLCanvasElement, seed: number, count: number): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const rnd = mulberry32(seed);
  const w = canvas.width;
  const h = canvas.height;

  for (let i = 0; i < count; i++) {
    const cx = rnd() * w;
    const cy = h * 0.06 + rnd() * h * 0.88;
    // Fade out craters toward the poles where the UV mapping stretches.
    const latFactor = Math.sin((cy / h) * Math.PI);
    const radius = (2 + Math.pow(rnd(), 3) * 26) * latFactor;
    if (radius < 1.2) continue;

    const g = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius);
    const strength = 0.22 + rnd() * 0.3;
    g.addColorStop(0, `rgba(20,18,16,${strength * 0.55})`);
    g.addColorStop(0.55, `rgba(30,27,24,${strength * 0.5})`);
    g.addColorStop(0.78, `rgba(245,240,232,${strength * 0.5})`);
    g.addColorStop(1, "rgba(0,0,0,0)");

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
  }
}

function toTexture(canvas: HTMLCanvasElement, srgb: boolean): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function buildPlanetTexture(id: PlanetId): { map: THREE.Texture; bump: THREE.Texture } {
  const shade = SHADERS[id];

  const colorBase = makeCanvas(BASE_W, BASE_H);
  const bumpBase = makeCanvas(BASE_W, BASE_H);
  const colorCtx = colorBase.getContext("2d");
  const bumpCtx = bumpBase.getContext("2d");
  if (!colorCtx || !bumpCtx) {
    throw new Error("2D canvas context unavailable");
  }

  const colorData = colorCtx.createImageData(BASE_W, BASE_H);
  const bumpData = bumpCtx.createImageData(BASE_W, BASE_H);
  const cpx = colorData.data;
  const bpx = bumpData.data;

  const ctx: ShadeCtx = { x: 0, y: 0, z: 0, lat: 0, lon: 0, u: 0, v: 0, r: 0, g: 0, b: 0, h: 0.5 };

  for (let j = 0; j < BASE_H; j++) {
    const v = (j + 0.5) / BASE_H;
    const lat = (0.5 - v) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);

    for (let i = 0; i < BASE_W; i++) {
      const u = (i + 0.5) / BASE_W;
      const lon = u * Math.PI * 2;

      ctx.x = cosLat * Math.cos(lon);
      ctx.y = sinLat;
      ctx.z = cosLat * Math.sin(lon);
      ctx.lat = lat;
      ctx.lon = lon;
      ctx.u = u;
      ctx.v = v;

      shade(ctx);

      const p = (j * BASE_W + i) * 4;
      cpx[p] = ctx.r;
      cpx[p + 1] = ctx.g;
      cpx[p + 2] = ctx.b;
      cpx[p + 3] = 255;

      const hv = ctx.h * 255;
      bpx[p] = hv;
      bpx[p + 1] = hv;
      bpx[p + 2] = hv;
      bpx[p + 3] = 255;
    }
  }

  colorCtx.putImageData(colorData, 0, 0);
  bumpCtx.putImageData(bumpData, 0, 0);

  if (id === "mercury" || id === "mars") {
    drawCraters(colorBase, id === "mercury" ? 7717 : 3391, id === "mercury" ? 260 : 150);
  }

  // Upscale smoothly: the base field is low frequency by nature, and the
  // smoothing hides the interpolation grid on the sphere.
  const outW = BASE_W * OUT_SCALE;
  const outH = BASE_H * OUT_SCALE;
  const out = makeCanvas(outW, outH);
  const outCtx = out.getContext("2d");
  if (!outCtx) throw new Error("2D canvas context unavailable");
  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = "high";
  outCtx.drawImage(colorBase, 0, 0, outW, outH);

  // Sprinkle a little fine grain so close-ups do not look plastic.
  const rnd = mulberry32(id.length * 7919 + 13);
  outCtx.globalAlpha = 0.05;
  for (let k = 0; k < 2400; k++) {
    const gx = rnd() * outW;
    const gy = rnd() * outH;
    const s = 0.6 + rnd() * 1.4;
    const bright = rnd() > 0.5;
    outCtx.fillStyle = bright ? "#ffffff" : "#000000";
    outCtx.fillRect(gx, gy, s, s);
  }
  outCtx.globalAlpha = 1;

  return {
    map: toTexture(out, true),
    bump: toTexture(bumpBase, false),
  };
}

function buildCloudTexture(): THREE.Texture {
  const w = BASE_W;
  const h = BASE_H;
  const canvas = makeCanvas(w, h);
  const ctx2d = canvas.getContext("2d");
  if (!ctx2d) throw new Error("2D canvas context unavailable");
  const data = ctx2d.createImageData(w, h);
  const px = data.data;

  for (let j = 0; j < h; j++) {
    const v = (j + 0.5) / h;
    const lat = (0.5 - v) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);

    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      const lon = u * Math.PI * 2;
      const x = cosLat * Math.cos(lon);
      const y = sinLat;
      const z = cosLat * Math.sin(lon);

      const warp = fbm3(x * 2.2 + 9, y * 2.2, z * 2.2, 3);
      const n = fbm3(
        x * 2.6 + warp * 1.6,
        y * 4.6,
        z * 2.6 + warp * 1.6,
        5,
      );
      const banding = Math.sin(lat * 8.5 + warp * 2.0) * 0.1;
      const coverage = smoothstep(0.02, 0.55, n + banding);

      const p = (j * w + i) * 4;
      px[p] = 255;
      px[p + 1] = 255;
      px[p + 2] = 255;
      px[p + 3] = Math.round(coverage * 232);
    }
  }

  ctx2d.putImageData(data, 0, 0);
  return toTexture(canvas, true);
}

/* -------------------------------------------------------------------------- */
/*  Shared sprite / atmosphere art                                            */
/* -------------------------------------------------------------------------- */

export function createStarSprite(size = 64): THREE.Texture {
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  const c = size / 2;
  const g = ctx.createRadialGradient(c, c, 0, c, c, c);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,255,255,0.85)");
  g.addColorStop(0.55, "rgba(190,205,255,0.28)");
  g.addColorStop(1, "rgba(120,140,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGlowSprite(color: string, size = 256, falloff = 2.4): THREE.Texture {
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  const c = size / 2;
  const g = ctx.createRadialGradient(c, c, 0, c, c, c);
  const base = new THREE.Color(color);
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const alpha = Math.pow(1 - t, falloff);
    g.addColorStop(
      t,
      `rgba(${Math.round(base.r * 255)},${Math.round(base.g * 255)},${Math.round(
        base.b * 255,
      )},${alpha.toFixed(3)})`,
    );
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft, irregular cloud used for the background nebulae. */
export function createNebulaTexture(seed: number, tint: [number, number, number]): THREE.Texture {
  const size = 256;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  const data = ctx.createImageData(size, size);
  const px = data.data;
  const rnd = mulberry32(seed);

  const lobes = Array.from({ length: 6 }, () => ({
    x: 0.2 + rnd() * 0.6,
    y: 0.2 + rnd() * 0.6,
    r: 0.12 + rnd() * 0.26,
    s: 0.6 + rnd() * 0.9,
  }));

  for (let j = 0; j < size; j++) {
    const v = j / size;
    for (let i = 0; i < size; i++) {
      const u = i / size;

      let density = 0;
      for (const lobe of lobes) {
        const dx = (u - lobe.x) / lobe.r;
        const dy = (v - lobe.y) / lobe.r;
        const d = Math.sqrt(dx * dx + dy * dy);
        density += lobe.s * Math.exp(-d * d * 1.9);
      }

      const n = fbm3(u * 3.4, v * 3.4, seed * 0.37, 5) * 0.5 + 0.5;
      const n2 = fbm3(u * 8.0 + 3, v * 8.0, seed * 0.11, 3) * 0.5 + 0.5;
      const detail = Math.pow(n, 1.6) * (0.55 + n2 * 0.75);

      // Circular falloff keeps the sprite edges invisible.
      const cu = u - 0.5;
      const cv = v - 0.5;
      const edge = 1 - smoothstep(0.3, 0.5, Math.sqrt(cu * cu + cv * cv));

      const alpha = clamp01(density * detail * edge * 1.75);
      const p = (j * size + i) * 4;
      const bright = 0.55 + detail * 0.45;
      px[p] = clamp01(tint[0] * bright) * 255;
      px[p + 1] = clamp01(tint[1] * bright) * 255;
      px[p + 2] = clamp01(tint[2] * bright) * 255;
      px[p + 3] = alpha * 255;
    }
  }

  ctx.putImageData(data, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Radial ring band texture — sampled by the ring shader with the radial coord. */
export function createRingTexture(id: PlanetId): THREE.Texture {
  const w = 512;
  const canvas = makeCanvas(w, 8);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  const data = ctx.createImageData(w, 8);
  const px = data.data;

  const isSaturn = id === "saturn";
  const isUranus = id === "uranus";
  const rnd = mulberry32(isSaturn ? 4242 : 8181);

  // Pre-compute a smooth band pattern.
  const bands: number[] = [];
  for (let i = 0; i < w; i++) {
    const t = i / (w - 1);
    const coarse = Math.sin(t * 41 + Math.sin(t * 9.3) * 3.1);
    const fine = Math.sin(t * 157 + rnd() * 0.6);
    let a = 0.5 + coarse * 0.28 + fine * 0.12;

    if (isSaturn) {
      // Cassini division and the Encke gap.
      a *= 1 - 0.92 * Math.exp(-Math.pow((t - 0.62) / 0.022, 2));
      a *= 1 - 0.6 * Math.exp(-Math.pow((t - 0.87) / 0.009, 2));
      a *= smoothstep(0.0, 0.09, t) * (1 - smoothstep(0.94, 1.0, t));
      a *= 0.75 + 0.35 * Math.exp(-Math.pow((t - 0.42) / 0.18, 2));
    } else {
      // Uranus: a few narrow, dark rings.
      const ring =
        Math.exp(-Math.pow((t - 0.42) / 0.02, 2)) +
        Math.exp(-Math.pow((t - 0.62) / 0.015, 2)) +
        Math.exp(-Math.pow((t - 0.8) / 0.012, 2)) * 0.7;
      a = ring * 0.55;
    }

    bands.push(clamp01(a));
  }

  for (let j = 0; j < 8; j++) {
    for (let i = 0; i < w; i++) {
      const t = i / (w - 1);
      const a = bands[i];
      const p = (j * w + i) * 4;
      const warm = isSaturn
        ? { r: 236, g: 220, b: 186 }
        : { r: 168, g: 214, b: 224 };
      const shade = 0.75 + 0.35 * Math.sin(t * 24);
      px[p] = clamp01((warm.r / 255) * shade) * 255;
      px[p + 1] = clamp01((warm.g / 255) * shade) * 255;
      px[p + 2] = clamp01((warm.b / 255) * shade) * 255;
      px[p + 3] = a * 255;
    }
  }

  ctx.putImageData(data, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/* -------------------------------------------------------------------------- */
/*  Cache + async preload                                                     */
/* -------------------------------------------------------------------------- */

const planetCache = new Map<PlanetId, PlanetTextures>();
let cloudTexture: THREE.Texture | null = null;

export function getPlanetTextures(id: PlanetId): PlanetTextures | undefined {
  return planetCache.get(id);
}

export function getCloudTexture(): THREE.Texture | null {
  return cloudTexture;
}

const nextFrame = () =>
  new Promise<void>((resolve) => {
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 0);
    }
  });

/**
 * Builds every planet map, yielding to the browser between planets so the
 * loading animation keeps running. Progress is reported in the 0..1 range.
 */
export async function preloadPlanetTextures(
  ids: PlanetId[],
  onProgress: (value: number) => void,
): Promise<void> {
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    if (!planetCache.has(id)) {
      const { map, bump } = buildPlanetTexture(id);
      const entry: PlanetTextures = { map, bump };
      if (id === "earth") {
        if (!cloudTexture) cloudTexture = buildCloudTexture();
        entry.clouds = cloudTexture;
      }
      planetCache.set(id, entry);
    }
    onProgress((i + 1) / ids.length);
    await nextFrame();
  }
}

export function disposePlanetTextures(): void {
  planetCache.forEach((entry) => {
    entry.map.dispose();
    entry.bump.dispose();
    entry.clouds?.dispose();
  });
  planetCache.clear();
  cloudTexture = null;
}
