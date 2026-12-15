"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mulberry32 } from "@/lib/noise";
import { useNebula, QUALITY_PRESETS } from "@/lib/store";

const VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uDrift;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;

    float twinkle = 0.62 + 0.38 * sin(uTime * 1.5 + aPhase * 6.28318);
    vTwinkle = twinkle;
    vColor = aColor;

    // The field is camera-locked, so apparent size is depth independent.
    float size = aSize * uPixelRatio * (0.78 + twinkle * 0.42) * uDrift;
    gl_PointSize = clamp(size, 0.6, 28.0);
  }
`;

const FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec2 coord = gl_PointCoord - 0.5;
    float d = length(coord);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.0, d);
    float alpha = pow(core, 1.85);
    vec3 col = vColor * (0.55 + vTwinkle * 0.85);
    col += vec3(1.0) * pow(core, 9.0) * 0.45;
    gl_FragColor = vec4(col, alpha * 0.92);
  }
`;

const STAR_TINTS = [
  [0.72, 0.82, 1.0],
  [0.92, 0.95, 1.0],
  [1.0, 0.97, 0.9],
  [1.0, 0.86, 0.7],
  [0.86, 0.78, 1.0],
  [0.7, 0.95, 1.0],
];

export function Starfield() {
  const quality = useNebula((state) => state.quality);
  const preset = QUALITY_PRESETS[quality];
  const groupRef = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const count = preset.stars;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const rnd = mulberry32(0x51ed1e);

    for (let i = 0; i < count; i++) {
      // Uniform direction on a sphere, radius in a thick shell.
      const u = rnd() * 2 - 1;
      const theta = rnd() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const radius = 260 + Math.pow(rnd(), 0.6) * 700;

      positions[i * 3] = Math.cos(theta) * s * radius;
      positions[i * 3 + 1] = u * radius;
      positions[i * 3 + 2] = Math.sin(theta) * s * radius;

      const tint = STAR_TINTS[Math.floor(rnd() * STAR_TINTS.length)];
      const brightness = 0.62 + rnd() * 0.78;
      colors[i * 3] = tint[0] * brightness;
      colors[i * 3 + 1] = tint[1] * brightness;
      colors[i * 3 + 2] = tint[2] * brightness;

      // A handful of oversized hero stars anchor the composition.
      sizes[i] = rnd() > 0.985 ? 4.2 + rnd() * 3.6 : 1.05 + Math.pow(rnd(), 2.5) * 2.9;
      phases[i] = rnd();
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1100);
    return geo;
  }, [preset.stars]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: 1 },
          uDrift: { value: 1 },
        },
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uPixelRatio.value = Math.min(2, state.gl.getPixelRatio());
    if (groupRef.current) {
      groupRef.current.position.copy(state.camera.position);
    }
  });

  return <points ref={groupRef} geometry={geometry} material={material} frustumCulled={false} renderOrder={-10} />;
}
