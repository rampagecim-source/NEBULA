"use client";

import { useCallback, useEffect, useRef } from "react";
import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { galaxyPose, planetOffset, planetPose, planetNodes, systemPose } from "@/lib/camera";
import { PLANET_MAP } from "@/lib/planets";
import { useNebula } from "@/lib/store";

const UP = new THREE.Vector3(0, 1, 0);
const IDLE_DELAY = 5500;

export function CameraRig() {
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);

  const view = useNebula((state) => state.view);
  const selected = useNebula((state) => state.selected);

  const transitioning = useRef(true);
  const followNode = useRef<THREE.Object3D | null>(null);
  const lastInteraction = useRef(0);
  const dragging = useRef(false);

  /* Pre-allocated scratch vectors — no per-frame garbage. */
  const desiredPos = useRef(new THREE.Vector3());
  const desiredTarget = useRef(new THREE.Vector3());
  const tmp = useRef(new THREE.Vector3());
  const focused = useRef(new THREE.Vector3());

  /** Recompute the destination for the current mode. */
  const aim = useCallback(
    (aspectValue: number) => {
      const currentView = useNebula.getState().view;
      const currentSelected = useNebula.getState().selected;

      if (currentView === "galaxy") {
        const pose = galaxyPose(aspectValue);
        desiredPos.current.set(...pose.position);
        desiredTarget.current.set(...pose.target);
        followNode.current = null;
        return;
      }

      if (currentSelected) {
        const node = planetNodes.get(currentSelected);
        const data = PLANET_MAP[currentSelected];
        if (node) {
          node.getWorldPosition(tmp.current);
          const focusPos = tmp.current.clone();
          const { direction, distance } = planetPose(data.sceneRadius, focusPos);
          const offset = planetOffset(data.sceneRadius, aspectValue, focusPos);
          desiredTarget.current.copy(focusPos).add(offset);
          desiredPos.current
            .copy(desiredTarget.current)
            .addScaledVector(tmp.current.set(...direction), distance);
          followNode.current = node;
        }
        return;
      }

      const pose = systemPose(aspectValue);
      desiredPos.current.set(...pose.position);
      desiredTarget.current.set(...pose.target);
      followNode.current = null;
    },
    [],
  );

  // Immediate placement on first mount so there is no fly-in from origin.
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const pose = systemPose(window.innerWidth / Math.max(1, window.innerHeight));
    camera.position.set(...pose.position);
    controls.target.set(...pose.target);
    controls.update();
    transitioning.current = false;
    lastInteraction.current = performance.now();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-aim whenever the mode changes.
  useEffect(() => {
    aim(size.width / Math.max(1, size.height));
    transitioning.current = true;
  }, [view, selected, aim, size.width, size.height]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const dt = Math.min(delta, 0.05);
    const state = useNebula.getState();

    if (transitioning.current) {
      controls.enabled = false;
      const k = 1 - Math.exp(-dt * 2.6);

      // A focused planet keeps orbiting, so refresh the destination each frame.
      if (followNode.current) {
        const node = followNode.current;
        const data = state.selected ? PLANET_MAP[state.selected] : null;
        if (data) {
          node.getWorldPosition(tmp.current);
          const { direction, distance } = planetPose(data.sceneRadius, tmp.current);
          const offset = planetOffset(
            data.sceneRadius,
            size.width / Math.max(1, size.height),
            tmp.current,
          );
          desiredTarget.current.copy(tmp.current).add(offset);
          desiredPos.current
            .copy(desiredTarget.current)
            .addScaledVector(tmp.current.set(...direction), distance);
        }
      }

      camera.position.lerp(desiredPos.current, k);
      controls.target.lerp(desiredTarget.current, k);

      const arrived =
        camera.position.distanceToSquared(desiredPos.current) < 0.06 &&
        controls.target.distanceToSquared(desiredTarget.current) < 0.06;

      if (arrived) {
        transitioning.current = false;
        controls.enabled = true;
        lastInteraction.current = performance.now();
      }
    } else if (followNode.current) {
      // Rigid follow: the planet stays framed while the user orbits freely.
      const data = state.selected ? PLANET_MAP[state.selected] : null;
      followNode.current.getWorldPosition(focused.current);
      if (data) {
        focused.current.add(
          planetOffset(data.sceneRadius, size.width / Math.max(1, size.height), focused.current),
        );
      }
      // Move camera and target by the same delta so the orbit distance and
      // angle the visitor chose are preserved while the planet travels.
      tmp.current.copy(focused.current).sub(controls.target);
      camera.position.add(tmp.current);
      controls.target.copy(focused.current);
    } else if (
      state.view === "system" &&
      !state.selected &&
      !dragging.current &&
      performance.now() - lastInteraction.current > IDLE_DELAY
    ) {
      // Gentle idle drift for a cinematic feel.
      camera.position
        .sub(controls.target)
        .applyAxisAngle(UP, dt * 0.028)
        .add(controls.target);
    }

    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.06}
      enablePan={false}
      rotateSpeed={0.62}
      zoomSpeed={0.8}
      minDistance={1.4}
      maxDistance={520}
      minPolarAngle={0.06}
      maxPolarAngle={Math.PI - 0.06}
      onStart={() => {
        lastInteraction.current = performance.now();
        dragging.current = true;
        // Let the user interrupt a fly-to at any time.
        if (transitioning.current) {
          transitioning.current = false;
          const controls = controlsRef.current;
          if (controls) controls.enabled = true;
        }
      }}
      onEnd={() => {
        dragging.current = false;
        lastInteraction.current = performance.now();
      }}
    />
  );
}
