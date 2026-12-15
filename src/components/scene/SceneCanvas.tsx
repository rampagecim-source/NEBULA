"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CameraRig } from "./CameraRig";
import { GalaxyView } from "./GalaxyView";
import { NebulaField } from "./NebulaField";
import { SolarSystem } from "./SolarSystem";
import { Starfield } from "./Starfield";
import { CAMERA_FOV } from "@/lib/camera";
import { UI } from "@/lib/i18n";
import { QUALITY_PRESETS, useNebula } from "@/lib/store";

/* -------------------------------------------------------------------------- */
/*  View crossfade                                                            */
/* -------------------------------------------------------------------------- */

function ViewStage() {
  const systemRef = useRef<THREE.Group>(null);
  const galaxyRef = useRef<THREE.Group>(null);
  const mix = useRef(useNebula.getState().view === "galaxy" ? 1 : 0);

  useFrame((_, delta) => {
    const target = useNebula.getState().view === "galaxy" ? 1 : 0;
    const dt = Math.min(delta, 0.05);
    mix.current = THREE.MathUtils.damp(mix.current, target, 3.4, dt);
    const value = mix.current;

    if (systemRef.current) {
      systemRef.current.visible = value < 0.998;
      systemRef.current.scale.setScalar(Math.max(0.0001, 1 - value));
    }
    if (galaxyRef.current) {
      galaxyRef.current.visible = value > 0.002;
      galaxyRef.current.scale.setScalar(Math.max(0.0001, value));
    }
  });

  return (
    <>
      <group ref={systemRef}>
        <SolarSystem />
      </group>
      <group ref={galaxyRef}>
        <GalaxyView />
      </group>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Boot + performance guards                                                 */
/* -------------------------------------------------------------------------- */

function BootSignal() {
  const frames = useRef(0);
  const setSceneReady = useNebula((state) => state.setSceneReady);

  useFrame(() => {
    frames.current += 1;
    if (frames.current === 3) setSceneReady();
  });

  return null;
}

function PerformanceGuard() {
  const elapsed = useRef(0);
  const frames = useRef(0);
  const slowWindows = useRef(0);
  const downgrades = useRef(0);
  const warmup = useRef(0);

  useFrame((_, delta) => {
    warmup.current += delta;
    if (warmup.current < 6) return;

    elapsed.current += delta;
    frames.current += 1;

    if (elapsed.current < 3) return;

    const fps = frames.current / elapsed.current;
    frames.current = 0;
    elapsed.current = 0;

    const state = useNebula.getState();
    if (state.qualityLocked || downgrades.current >= 2) return;

    // Two slow windows in a row before acting, so a single hitch is ignored.
    if (fps >= 30) {
      slowWindows.current = 0;
      return;
    }
    slowWindows.current += 1;
    if (slowWindows.current < 2 || state.quality === "low") return;

    const next = state.quality === "high" ? "medium" : "low";
    downgrades.current += 1;
    slowWindows.current = 0;
    state.setQuality(next);
    state.showToast(
      UI[state.lang].toast.performance(UI[state.lang].quality[next].name.toLowerCase()),
    );
  });

  return null;
}

function CameraFill() {
  const ref = useRef<THREE.DirectionalLight>(null);

  useFrame(({ camera }) => {
    if (ref.current) ref.current.position.copy(camera.position);
  });

  // A cool headlight keeps the night side readable without killing the contrast
  // of the sunlit hemisphere.
  return <directionalLight ref={ref} intensity={0.55} color="#8fa4ff" />;
}

/* -------------------------------------------------------------------------- */
/*  Canvas                                                                    */
/* -------------------------------------------------------------------------- */

export default function SceneCanvas() {
  const quality = useNebula((state) => state.quality);
  const preset = QUALITY_PRESETS[quality];
  const setSceneReady = useNebula((state) => state.setSceneReady);
  const selectPlanet = useNebula((state) => state.selectPlanet);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const onVisibility = () => setActive(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return (
    <Canvas
      dpr={[1, preset.dpr]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: CAMERA_FOV, near: 0.08, far: 6000, position: [0, 34, 72] }}
      gl={{
        antialias: preset.antialias,
        alpha: false,
        powerPreference: "high-performance",
        stencil: false,
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.12;
        setSceneReady();
      }}
      onPointerMissed={() => {
        const state = useNebula.getState();
        if (state.view === "system" && state.selected) selectPlanet(null);
      }}
      style={{ touchAction: "none" }}
    >
      <color attach="background" args={["#03030a"]} />
      <ambientLight intensity={0.32} color="#6d80d8" />
      <CameraFill />

      <Starfield />
      <NebulaField />

      <ViewStage />

      <CameraRig />
      <BootSignal />
      <PerformanceGuard />
    </Canvas>
  );
}
