"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mulberry32 } from "@/lib/noise";
import { useNebula, QUALITY_PRESETS } from "@/lib/store";
import { createNebulaTexture } from "@/lib/textures";

interface CloudSpec {
  texture: number;
  position: [number, number, number];
  scale: number;
  opacity: number;
  rotation: number;
  color: string;
}

const TINTS: Array<[number, number, number]> = [
  [0.44, 0.22, 0.92],
  [0.15, 0.32, 0.95],
  [0.72, 0.18, 0.72],
  [0.12, 0.55, 0.9],
  [0.5, 0.3, 0.85],
];

const SPRITE_COLORS = ["#a98bff", "#6aa8ff", "#e089ff", "#71d9ff", "#b79bff"];

export function NebulaField() {
  const quality = useNebula((state) => state.quality);
  const layers = QUALITY_PRESETS[quality].nebulaLayers;
  const groupRef = useRef<THREE.Group>(null);

  const textures = useMemo(
    () => TINTS.map((tint, index) => createNebulaTexture(2200 + index * 137, tint)),
    [],
  );

  useEffect(() => {
    return () => {
      textures.forEach((texture) => texture.dispose());
    };
  }, [textures]);

  const clouds = useMemo<CloudSpec[]>(() => {
    const rnd = mulberry32(0x2b7f31);
    const list: CloudSpec[] = [];

    for (let i = 0; i < layers; i++) {
      // Keep the clouds away from the ecliptic centre so planets stay readable.
      const az = rnd() * Math.PI * 2;
      const elevation = (rnd() - 0.5) * 1.9;
      const radius = 430 + rnd() * 520;
      const cosEl = Math.cos(elevation);

      list.push({
        texture: Math.floor(rnd() * textures.length),
        position: [
          Math.cos(az) * cosEl * radius,
          Math.sin(elevation) * radius * 0.75,
          Math.sin(az) * cosEl * radius,
        ],
        scale: 380 + Math.pow(rnd(), 1.5) * 460,
        opacity: 0.1 + rnd() * 0.24,
        rotation: rnd() * Math.PI * 2,
        color: SPRITE_COLORS[Math.floor(rnd() * SPRITE_COLORS.length)],
      });
    }

    return list;
  }, [layers, textures.length]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const dt = Math.min(delta, 0.05);
    // Pointer parallax — a few units of drift is enough to sell the depth.
    const tx = state.pointer.x * 26;
    const ty = state.pointer.y * 18;
    const k = 1 - Math.exp(-dt * 1.6);
    group.position.x += (tx - group.position.x) * k;
    group.position.y += (ty - group.position.y) * k;
  });

  return (
    <group ref={groupRef}>
      {clouds.map((cloud, index) => (
        <sprite
          key={index}
          position={cloud.position}
          scale={[cloud.scale, cloud.scale, 1]}
          renderOrder={-5}
        >
          <spriteMaterial
            map={textures[cloud.texture]}
            color={cloud.color}
            transparent
            opacity={cloud.opacity}
            rotation={cloud.rotation}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      ))}
    </group>
  );
}
