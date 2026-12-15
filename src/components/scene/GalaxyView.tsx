"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mulberry32 } from "@/lib/noise";
import { useNebula, QUALITY_PRESETS } from "@/lib/store";
import { createGlowSprite } from "@/lib/textures";

const VERTEX = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uScale;
  varying vec3 vColor;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;

    float pulse = 0.86 + 0.14 * sin(uTime * 0.9 + aSize * 12.0);
    vColor = aColor;

    float size = aSize * uPixelRatio * uScale * (300.0 / max(1.0, -mv.z)) * pulse;
    gl_PointSize = clamp(size, 0.6, 22.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;

  void main() {
    vec2 coord = gl_PointCoord - 0.5;
    float d = length(coord);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.0, d);
    float alpha = pow(core, 1.7) * uOpacity;
    vec3 col = vColor + vec3(1.0) * pow(core, 10.0) * 0.35;
    gl_FragColor = vec4(col, alpha);
  }
`;

interface GalaxyBuffers {
  stars: THREE.BufferGeometry;
  dust: THREE.BufferGeometry;
}

const GALAXY_RADIUS = 120;

function buildGeometry(count: number, seed: number, dust: boolean): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);

  const rnd = mulberry32(seed);
  const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;

  const core = new THREE.Color("#ffe9c4");
  const mid = new THREE.Color("#c69dff");
  const outer = new THREE.Color("#5d8dff");
  const tmp = new THREE.Color();

  const arms = 4;
  const armSpread = (Math.PI * 2) / arms;
  const bulgeCount = Math.floor(count * 0.16);

  for (let i = 0; i < count; i++) {
    let x = 0;
    let y = 0;
    let z = 0;
    let t = 1;

    if (i < bulgeCount) {
      // Central bulge: a dense, warm ellipsoid.
      const r = Math.pow(rnd(), 0.62) * 26;
      const theta = rnd() * Math.PI * 2;
      const phi = Math.acos(2 * rnd() - 1);
      x = r * Math.sin(phi) * Math.cos(theta);
      z = r * Math.sin(phi) * Math.sin(theta);
      y = r * Math.cos(phi) * 0.55;
      t = (r / 26) * 0.35;
    } else {
      t = Math.pow(rnd(), 0.55);
      const radius = 12 + t * GALAXY_RADIUS;
      const arm = i % arms;
      const angle = arm * armSpread + t * 5.4;
      const scatter = (0.06 + t * 0.26) * GALAXY_RADIUS;

      x = Math.cos(angle) * radius + gauss() * scatter;
      z = Math.sin(angle) * radius + gauss() * scatter;
      const thickness = (1 - t * 0.82) * 8.5 + 1.1;
      y = gauss() * thickness;
    }

    const p = i * 3;
    positions[p] = x;
    positions[p + 1] = y;
    positions[p + 2] = z;

    if (t < 0.42) {
      tmp.copy(core).lerp(mid, t / 0.42);
    } else {
      tmp.copy(mid).lerp(outer, (t - 0.42) / 0.58);
    }

    const brightness = 0.55 + rnd() * 0.6;
    colors[p] = tmp.r * brightness;
    colors[p + 1] = tmp.g * brightness;
    colors[p + 2] = tmp.b * brightness;

    sizes[i] = dust ? 2.4 + rnd() * 5.5 : 0.55 + Math.pow(rnd(), 2.2) * 1.9;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), GALAXY_RADIUS * 1.6);
  return geo;
}

function makeMaterial(opacity: number, scale: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uScale: { value: scale },
      uOpacity: { value: opacity },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

export function GalaxyView() {
  const quality = useNebula((state) => state.quality);
  const preset = QUALITY_PRESETS[quality];
  const spinRef = useRef<THREE.Group>(null);

  const buffers = useMemo<GalaxyBuffers>(
    () => ({
      stars: buildGeometry(preset.galaxyStars, 0x9d2c1e, false),
      dust: buildGeometry(preset.galaxyDust, 0x31c4d2, true),
    }),
    [preset.galaxyStars, preset.galaxyDust],
  );

  const starMaterial = useMemo(() => makeMaterial(0.95, 1.32), []);
  const dustMaterial = useMemo(() => makeMaterial(0.19, 1.08), []);

  const coreGlow = useMemo(() => createGlowSprite("#ffd9a0", 256, 2.2), []);
  const armGlow = useMemo(() => createGlowSprite("#a97dff", 256, 2.8), []);

  const armClouds = useMemo(() => {
    const rnd = mulberry32(0x6f21ab);
    return Array.from({ length: 7 }, (_, index) => {
      const arm = index % 4;
      const t = 0.35 + rnd() * 0.6;
      const angle = arm * (Math.PI / 2) + t * 5.4 + (rnd() - 0.5) * 0.5;
      const radius = 14 + t * GALAXY_RADIUS * 0.95;
      return {
        position: [Math.cos(angle) * radius, (rnd() - 0.5) * 7, Math.sin(angle) * radius] as [
          number,
          number,
          number,
        ],
        scale: 70 + rnd() * 90,
        opacity: 0.1 + rnd() * 0.12,
      };
    });
  }, []);

  useEffect(() => {
    return () => {
      coreGlow.dispose();
      armGlow.dispose();
    };
  }, [coreGlow, armGlow]);

  useEffect(() => {
    return () => {
      buffers.stars.dispose();
      buffers.dust.dispose();
    };
  }, [buffers]);

  useEffect(() => {
    return () => {
      starMaterial.dispose();
      dustMaterial.dispose();
    };
  }, [starMaterial, dustMaterial]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    starMaterial.uniforms.uTime.value = t;
    dustMaterial.uniforms.uTime.value = t;
    const dpr = Math.min(2, state.gl.getPixelRatio());
    starMaterial.uniforms.uPixelRatio.value = dpr;
    dustMaterial.uniforms.uPixelRatio.value = dpr;

    if (spinRef.current) {
      spinRef.current.rotation.y += dt * 0.035;
    }
  });

  return (
    <group rotation={[0.14, 0, -0.2]}>
      <group ref={spinRef}>
        <points geometry={buffers.dust} material={dustMaterial} frustumCulled={false} />
        <points geometry={buffers.stars} material={starMaterial} frustumCulled={false} />

        {/* Galactic core */}
        <mesh>
          <sphereGeometry args={[3.4, 24, 16]} />
          <meshBasicMaterial color="#fff3d6" />
        </mesh>

        <sprite scale={[70, 70, 1]}>
          <spriteMaterial
            map={coreGlow}
            color="#ffd9a0"
            transparent
            opacity={0.75}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>

        <sprite scale={[210, 210, 1]}>
          <spriteMaterial
            map={coreGlow}
            color="#b48bff"
            transparent
            opacity={0.22}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>

        {/* Faint nebula pockets along the arms */}
        {armClouds.map((cloud, index) => (
          <sprite key={index} position={cloud.position} scale={[cloud.scale, cloud.scale, 1]}>
            <spriteMaterial
              map={armGlow}
              color={index % 2 === 0 ? "#b58bff" : "#7fb6ff"}
              transparent
              opacity={cloud.opacity}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </sprite>
        ))}
      </group>
    </group>
  );
}
