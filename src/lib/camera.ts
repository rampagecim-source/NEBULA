import * as THREE from "three";
import type { PlanetId } from "./planets";
import { PLANETS } from "./planets";

/** Live 3D nodes registered by the scene so the camera rig can track planets. */
export const planetNodes = new Map<PlanetId, THREE.Object3D>();

export const CAMERA_FOV = 50;

const V_TAN = Math.tan((CAMERA_FOV * Math.PI) / 360);

export interface Pose {
  position: [number, number, number];
  target: [number, number, number];
}

/**
 * Points that must stay inside the viewport: every planet along its orbit plus
 * a little headroom for the floating label above it.
 */
const SYSTEM_POINTS: THREE.Vector3[] = (() => {
  const points: THREE.Vector3[] = [];
  const steps = 24;
  for (const planet of PLANETS) {
    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      points.push(
        new THREE.Vector3(
          Math.cos(angle) * planet.orbitRadius,
          planet.sceneRadius * 1.4,
          Math.sin(angle) * planet.orbitRadius,
        ),
      );
    }
  }
  return points;
})();

const GALAXY_POINTS: THREE.Vector3[] = (() => {
  const points: THREE.Vector3[] = [];
  const radius = 118;
  const steps = 36;
  for (let i = 0; i < steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
  }
  for (let i = 0; i < steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    points.push(
      new THREE.Vector3(Math.cos(angle) * radius * 0.6, 26, Math.sin(angle) * radius * 0.6),
    );
  }
  return points;
})();

/**
 * Binary-search the camera distance at which every point projects inside the
 * viewport for the current aspect ratio. Exact perspective maths, so nothing
 * ever clips regardless of screen shape.
 */
function fitDistance(points: THREE.Vector3[], aspect: number, elevation: number): number {
  const safeAspect = Math.min(Math.max(aspect, 0.4), 3.4);
  const hTan = V_TAN * safeAspect;
  const sinE = Math.sin(elevation);
  const cosE = Math.cos(elevation);

  const up = new THREE.Vector3(0, 1, 0);
  const camera = new THREE.Vector3();
  const view = new THREE.Vector3();
  const right = new THREE.Vector3();
  const upv = new THREE.Vector3();
  const rel = new THREE.Vector3();

  let lo = 12;
  let hi = 900;

  for (let iteration = 0; iteration < 26; iteration++) {
    const distance = (lo + hi) / 2;
    camera.set(0, sinE * distance, cosE * distance);
    view.set(0, 0, 0).sub(camera).normalize();
    right.crossVectors(view, up).normalize();
    upv.crossVectors(right, view).normalize();

    let worst = 0;
    for (const point of points) {
      rel.copy(point).sub(camera);
      const depth = rel.dot(view);
      if (depth <= 0.5) {
        worst = 10;
        break;
      }
      const ndcX = rel.dot(right) / (depth * hTan);
      const ndcY = rel.dot(upv) / (depth * V_TAN);
      worst = Math.max(worst, Math.abs(ndcX), Math.abs(ndcY));
    }

    // 0.9 keeps a breathing margin so the dock never covers a planet.
    if (worst > 0.9) lo = distance;
    else hi = distance;
  }

  return hi;
}

export function systemPose(aspect: number): Pose {
  const elevation = aspect < 0.95 ? 0.62 : 0.52;
  const distance = fitDistance(SYSTEM_POINTS, aspect, elevation);
  return {
    position: [0, Math.sin(elevation) * distance, Math.cos(elevation) * distance],
    target: [0, 0, 0],
  };
}

export function galaxyPose(aspect: number): Pose {
  const elevation = aspect < 0.95 ? 0.8 : 0.72;
  const distance = fitDistance(GALAXY_POINTS, aspect, elevation);
  return {
    position: [0, Math.sin(elevation) * distance, Math.cos(elevation) * distance],
    target: [0, 0, 0],
  };
}

/** Approach vector for a focused planet: outward from the Sun and off-axis. */
function focusDirection(position?: THREE.Vector3): THREE.Vector3 {
  if (!position) return new THREE.Vector3(0.5, 0.32, 0.8).normalize();

  const outward = new THREE.Vector3(position.x, 0, position.z);
  if (outward.lengthSq() < 1e-4) return new THREE.Vector3(0.5, 0.32, 0.8).normalize();

  // Swing away from the Sun–planet line so the planet shows a lit crescent
  // instead of a black silhouette, and lift above the orbital plane so the
  // camera looks over the other orbits rather than through them.
  outward.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), 1.15);
  outward.y = 0.62;
  return outward.normalize();
}

/** Camera offset used when focusing a single planet. */
export function planetPose(
  planetRadius: number,
  position?: THREE.Vector3,
): {
  direction: [number, number, number];
  distance: number;
} {
  const distance = planetRadius * 5.4 + 1.2;
  const dir = focusDirection(position);
  return {
    direction: [dir.x, dir.y, dir.z],
    distance,
  };
}

/**
 * Screen-space nudge that keeps the focused planet clear of the detail panel.
 * On wide screens the panel docks right, so the planet is pushed left; on tall
 * screens the panel becomes a bottom sheet, so the planet is pushed up.
 */
export function planetOffset(
  planetRadius: number,
  aspect: number,
  position?: THREE.Vector3,
): THREE.Vector3 {
  const { direction, distance } = planetPose(planetRadius, position);
  const viewDir = new THREE.Vector3(...direction).negate();
  const right = new THREE.Vector3().crossVectors(viewDir, new THREE.Vector3(0, 1, 0)).normalize();
  const viewUp = new THREE.Vector3().crossVectors(right, viewDir).normalize();
  const span = distance * V_TAN;

  if (aspect >= 1.05) {
    const limit = Math.min(aspect, 2.2);
    return right.multiplyScalar(span * limit * 0.28);
  }

  return viewUp.multiplyScalar(-span * 0.22);
}

