"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PlanetVisual } from "./PlanetVisual";
import { Sun } from "./Sun";
import { mulberry32 } from "@/lib/noise";
import { PLANETS } from "@/lib/planets";
import { useNebula, QUALITY_PRESETS } from "@/lib/store";

const START_PHASES = [0.4, 2.2, 3.9, 5.3, 1.1, 4.6, 5.9, 0.9];

export function SolarSystem() {
  const quality = useNebula((state) => state.quality);
  const preset = QUALITY_PRESETS[quality];

  return (
    <group>
      <Sun lowQuality={quality === "low"} />
      <OrbitGuides />
      <AsteroidBelt count={preset.asteroids} />
      {PLANETS.map((planet, index) => (
        <PlanetVisual
          key={planet.id}
          data={planet}
          preset={preset}
          phase={START_PHASES[index] ?? index}
        />
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Orbit guides                                                              */
/* -------------------------------------------------------------------------- */

const ORBIT_SEGMENTS = 192;

function OrbitGuides() {
  const selected = useNebula((state) => state.selected);

  const guides = useMemo(
    () =>
      PLANETS.map((planet) => {
        const points: THREE.Vector3[] = [];
        for (let i = 0; i < ORBIT_SEGMENTS; i++) {
          const angle = (i / ORBIT_SEGMENTS) * Math.PI * 2;
          points.push(
            new THREE.Vector3(
              Math.cos(angle) * planet.orbitRadius,
              0,
              Math.sin(angle) * planet.orbitRadius,
            ),
          );
        }
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({
          color: new THREE.Color("#6a7cff"),
          transparent: true,
          opacity: 0.13,
          depthWrite: false,
        });
        return { id: planet.id, line: new THREE.LineLoop(geometry, material) };
      }),
    [],
  );

  useEffect(() => {
    return () => {
      guides.forEach(({ line }) => {
        line.geometry.dispose();
        (line.material as THREE.Material).dispose();
      });
    };
  }, [guides]);

  useEffect(() => {
    guides.forEach(({ id, line }) => {
      const material = line.material as THREE.LineBasicMaterial;
      material.opacity = selected === id ? 0.55 : 0.13;
      material.color.set(selected === id ? "#a9b4ff" : "#6a7cff");
    });
  }, [selected, guides]);

  return (
    <group>
      {guides.map(({ id, line }) => (
        <primitive key={id} object={line} />
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Asteroid belt                                                             */
/* -------------------------------------------------------------------------- */

const BELT_INNER = 19.6;
const BELT_OUTER = 23;

function AsteroidBelt({ count }: { count: number }) {
  const groupRef = useRef<THREE.Group>(null);

  const mesh = useMemo(() => {
    const geometry = new THREE.DodecahedronGeometry(1, 0);
    const material = new THREE.MeshStandardMaterial({
      color: "#8d8478",
      roughness: 1,
      metalness: 0,
      flatShading: true,
    });
    const instanced = new THREE.InstancedMesh(geometry, material, count);
    instanced.instanceMatrix.setUsage(THREE.StaticDrawUsage);

    const rnd = mulberry32(0x4a71c3);
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const position = new THREE.Vector3();
    const scale = new THREE.Vector3();

    for (let i = 0; i < count; i++) {
      const angle = rnd() * Math.PI * 2;
      const radius = BELT_INNER + rnd() * (BELT_OUTER - BELT_INNER);
      position.set(
        Math.cos(angle) * radius,
        (rnd() - 0.5) * 0.9,
        Math.sin(angle) * radius,
      );
      euler.set(rnd() * Math.PI, rnd() * Math.PI, rnd() * Math.PI);
      quaternion.setFromEuler(euler);
      const size = 0.035 + Math.pow(rnd(), 2.4) * 0.16;
      scale.setScalar(size);
      matrix.compose(position, quaternion, scale);
      instanced.setMatrixAt(i, matrix);
    }

    instanced.instanceMatrix.needsUpdate = true;
    instanced.computeBoundingSphere();
    instanced.frustumCulled = false;
    return instanced;
  }, [count]);

  useEffect(() => {
    return () => {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
      mesh.dispose();
    };
  }, [mesh]);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.012;
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={mesh} />
    </group>
  );
}
