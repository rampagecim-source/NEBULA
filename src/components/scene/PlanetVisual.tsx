"use client";

import { useEffect, useMemo, useRef } from "react";
import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { planetNodes } from "@/lib/camera";
import { localizedPlanet } from "@/lib/i18n";
import type { PlanetData } from "@/lib/planets";
import { useNebula, type QualityPreset } from "@/lib/store";
import { getPlanetTextures, createRingTexture } from "@/lib/textures";

const ATMOSPHERE_VERTEX = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormalW;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const ATMOSPHERE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uPower;
  varying vec3 vWorld;
  varying vec3 vNormalW;

  void main() {
    vec3 n = normalize(vNormalW);
    vec3 viewDir = normalize(cameraPosition - vWorld);
    float fres = pow(1.0 - abs(dot(n, viewDir)), uPower);

    // The Sun sits at the origin, so the light direction is simply -position.
    vec3 sunDir = normalize(-vWorld);
    float sunLit = clamp(dot(n, sunDir) * 0.9 + 0.45, 0.0, 1.0);

    vec3 col = uColor * (0.55 + 0.45 * sunLit);
    float alpha = fres * uIntensity * sunLit;
    gl_FragColor = vec4(col * alpha, 1.0);
  }
`;

interface PlanetVisualProps {
  data: PlanetData;
  preset: QualityPreset;
  phase: number;
}

export function PlanetVisual({ data, preset, phase }: PlanetVisualProps) {
  const orbitRef = useRef<THREE.Group>(null);
  const tiltRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const cloudRef = useRef<THREE.Mesh>(null);
  const moonPivot = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Mesh>(null);

  const selected = useNebula((state) => state.selected === data.id);
  const hovered = useNebula((state) => state.hovered === data.id);
  const selectPlanet = useNebula((state) => state.selectPlanet);
  const setHovered = useNebula((state) => state.setHovered);
  const view = useNebula((state) => state.view);
  const lang = useNebula((state) => state.lang);
  const label = localizedPlanet(data.id, lang).name;

  const textures = useMemo(() => getPlanetTextures(data.id), [data.id]);

  const atmosphereMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: ATMOSPHERE_VERTEX,
        fragmentShader: ATMOSPHERE_FRAGMENT,
        uniforms: {
          uColor: { value: new THREE.Color(data.atmosphere.color) },
          uIntensity: { value: data.atmosphere.intensity },
          uPower: { value: data.atmosphere.power },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.BackSide,
      }),
    [data.atmosphere],
  );

  useEffect(() => {
    return () => {
      atmosphereMaterial.dispose();
    };
  }, [atmosphereMaterial]);

  useEffect(() => {
    const node = orbitRef.current;
    if (!node) return;
    planetNodes.set(data.id, node);
    return () => {
      planetNodes.delete(data.id);
    };
  }, [data.id]);

  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = "pointer";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const orbit = orbitRef.current;
    if (!orbit) return;

    const angle = phase + (t / data.orbitPeriod) * Math.PI * 2;
    orbit.position.set(
      Math.cos(angle) * data.orbitRadius,
      0,
      Math.sin(angle) * data.orbitRadius,
    );

    if (meshRef.current) {
      meshRef.current.rotation.y += (Math.PI * 2 * dt) / data.spinPeriod;
    }
    if (cloudRef.current) {
      cloudRef.current.rotation.y += (Math.PI * 2 * dt) / (data.spinPeriod * 0.86);
    }
    if (moonPivot.current) {
      moonPivot.current.rotation.y = (t / 14) * Math.PI * 2;
    }
    if (haloRef.current) {
      const target = selected ? 1 : hovered ? 0.6 : 0;
      const mat = haloRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity += (target * 0.55 - mat.opacity) * Math.min(1, dt * 8);
      haloRef.current.visible = mat.opacity > 0.01;
      haloRef.current.lookAt(state.camera.position);
    }
  });

  const segments = preset.segments;
  const rings = Math.max(16, Math.round(segments * 0.6));
  const radius = data.sceneRadius;
  const labelVisible = view === "system" && !selected;

  return (
    <group ref={orbitRef}>
      <group ref={tiltRef} rotation={[0, 0, THREE.MathUtils.degToRad(data.axialTilt)]}>
        <mesh
          ref={meshRef}
          onClick={(event) => {
            event.stopPropagation();
            selectPlanet(data.id);
          }}
          onPointerOver={(event) => {
            event.stopPropagation();
            setHovered(data.id);
          }}
          onPointerOut={() => setHovered(null)}
        >
          <sphereGeometry args={[radius, segments, Math.round(segments * 0.66)]} />
          {textures ? (
            <meshStandardMaterial
              map={textures.map}
              bumpMap={textures.bump}
              bumpScale={data.type === "Terrestrial" ? 0.035 : 0.012}
              roughness={data.type === "Terrestrial" ? 0.92 : 0.78}
              metalness={0.02}
            />
          ) : (
            <meshStandardMaterial color={data.accent} roughness={0.9} />
          )}
        </mesh>

        {textures?.clouds && (
          <mesh ref={cloudRef} scale={1.014}>
            <sphereGeometry args={[radius, Math.round(segments * 0.8), Math.round(segments * 0.55)]} />
            <meshStandardMaterial
              map={textures.clouds}
              transparent
              opacity={0.85}
              depthWrite={false}
              roughness={1}
            />
          </mesh>
        )}

        {/* Atmosphere halo */}
        <mesh scale={1.11}>
          <sphereGeometry args={[radius, Math.max(24, rings), Math.round(Math.max(24, rings) * 0.6)]} />
          <primitive object={atmosphereMaterial} attach="material" />
        </mesh>

        {/* Rings */}
        {data.hasRings && <PlanetRings data={data} />}

        {/* Earth's moon */}
        {data.id === "earth" && (
          <group ref={moonPivot}>
            <mesh position={[radius * 3.1, radius * 0.12, 0]}>
              <sphereGeometry args={[radius * 0.27, 24, 18]} />
              <meshStandardMaterial color="#b9b4ad" roughness={1} />
            </mesh>
          </group>
        )}

        {/* Hover / selection halo */}
        <mesh ref={haloRef} visible={false}>
          <ringGeometry args={[radius * 1.62, radius * 1.66, 72]} />
          <meshBasicMaterial
            color={data.accent}
            transparent
            opacity={0}
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      {/* Invisible, generously sized hit target for touch devices */}
      <mesh
        onClick={(event) => {
          event.stopPropagation();
          selectPlanet(data.id);
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          setHovered(data.id);
        }}
        onPointerOut={() => setHovered(null)}
      >
        <sphereGeometry args={[radius * 1.75, 12, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>

      {labelVisible && (
        <Html
          position={[0, radius + 0.85, 0]}
          center
          zIndexRange={[20, 0]}
          style={{ pointerEvents: "none" }}
        >
          <div
            className={`planet-label ${hovered ? "planet-label--hover" : ""}`}
            aria-hidden
          >
            <span className="planet-label__numeral">{data.numeral}</span>
            <span className="planet-label__name">{label}</span>
          </div>
        </Html>
      )}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Rings                                                                     */
/* -------------------------------------------------------------------------- */

function PlanetRings({ data }: { data: PlanetData }) {
  const inner = data.id === "saturn" ? data.sceneRadius * 1.32 : data.sceneRadius * 1.55;
  const outer = data.id === "saturn" ? data.sceneRadius * 2.42 : data.sceneRadius * 1.92;

  const geometry = useMemo(() => {
    const geo = new THREE.RingGeometry(inner, outer, 160, 4);
    return geo;
  }, [inner, outer]);

  const texture = useMemo(() => createRingTexture(data.id), [data.id]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: RING_VERTEX,
        fragmentShader: RING_FRAGMENT,
        uniforms: {
          uMap: { value: texture },
          uInner: { value: inner },
          uOuter: { value: outer },
          uOpacity: { value: data.id === "saturn" ? 1 : 0.4 },
        },
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    [texture, inner, outer, data.id],
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
      texture.dispose();
    };
  }, [geometry, material, texture]);

  return (
    <mesh geometry={geometry} material={material} rotation={[-Math.PI / 2, 0, 0]} />
  );
}

const RING_VERTEX = /* glsl */ `
  varying vec3 vPos;
  void main() {
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RING_FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uInner;
  uniform float uOuter;
  uniform float uOpacity;
  varying vec3 vPos;

  void main() {
    float r = length(vPos.xy);
    float t = clamp((r - uInner) / (uOuter - uInner), 0.0, 1.0);
    vec4 texel = texture2D(uMap, vec2(t, 0.5));
    if (texel.a < 0.004) discard;
    gl_FragColor = vec4(texel.rgb, texel.a * uOpacity);
  }
`;
