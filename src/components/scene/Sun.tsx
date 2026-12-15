"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SUN } from "@/lib/planets";
import { localizedSun } from "@/lib/i18n";
import { useNebula } from "@/lib/store";
import { createGlowSprite } from "@/lib/textures";

const SUN_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalV;
  void main() {
    vUv = uv;
    vNormalV = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SUN_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormalV;

  void main() {
    float t = uTime * 0.28;
    vec2 uv = vUv * vec2(26.0, 13.0);

    // Layered sines give a convincing boiling plasma without a noise texture.
    float n =
      sin(uv.x + t + sin(uv.y * 1.7 + t * 0.8)) * 0.5 +
      sin(uv.y * 2.3 - t * 0.6 + sin(uv.x * 1.3 + t)) * 0.3 +
      sin((uv.x + uv.y) * 1.9 + t * 1.5) * 0.2;

    float v = clamp(0.55 + n * 0.45, 0.0, 1.0);

    vec3 deep = vec3(1.0, 0.42, 0.08);
    vec3 mid = vec3(1.0, 0.68, 0.22);
    vec3 hot = vec3(1.0, 0.94, 0.72);
    vec3 col = mix(deep, mid, smoothstep(0.1, 0.6, v));
    col = mix(col, hot, smoothstep(0.62, 1.0, v));

    float limb = pow(1.0 - abs(dot(normalize(vNormalV), vec3(0.0, 0.0, 1.0))), 2.0);
    col += vec3(1.0, 0.6, 0.2) * limb * 1.1;

    gl_FragColor = vec4(col * (0.9 + v * 0.5), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function Sun({ lowQuality }: { lowQuality: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const selectPlanet = useNebula((state) => state.selectPlanet);
  const showToast = useNebula((state) => state.showToast);
  const lang = useNebula((state) => state.lang);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SUN_VERTEX,
        fragmentShader: SUN_FRAGMENT,
        uniforms: { uTime: { value: 0 } },
      }),
    [],
  );

  const glowTex = useMemo(() => createGlowSprite("#ffb257", 256, 2.6), []);
  const innerGlow = useMemo(() => createGlowSprite("#fff0c4", 256, 1.9), []);

  useEffect(() => {
    return () => {
      material.dispose();
      glowTex.dispose();
      innerGlow.dispose();
    };
  }, [material, glowTex, innerGlow]);

  useFrame((state, delta) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.02;
    }
  });

  return (
    <group>
      <pointLight intensity={2.6} decay={0} distance={0} color="#fff3dd" />

      <mesh
        ref={meshRef}
        onClick={(event) => {
          event.stopPropagation();
          const copy = localizedSun(lang);
          selectPlanet(null);
          showToast(`${copy.name} · ${copy.facts[0]}`);
        }}
      >
        <sphereGeometry args={[SUN.sceneRadius, lowQuality ? 32 : 56, lowQuality ? 24 : 40]} />
        <primitive object={material} attach="material" />
      </mesh>

      <sprite scale={[SUN.sceneRadius * 6.4, SUN.sceneRadius * 6.4, 1]}>
        <spriteMaterial
          map={innerGlow}
          color="#ffdfa8"
          transparent
          opacity={0.95}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>

      <sprite scale={[SUN.sceneRadius * 15, SUN.sceneRadius * 15, 1]}>
        <spriteMaterial
          map={glowTex}
          color="#ff9a4d"
          transparent
          opacity={0.5}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
    </group>
  );
}
