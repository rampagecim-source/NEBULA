"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Hints, Toast } from "@/components/ui/Hints";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { PlanetDock } from "@/components/ui/PlanetDock";
import { PlanetPanel } from "@/components/ui/PlanetPanel";
import { SettingsPanel } from "@/components/ui/SettingsPanel";
import { TopBar } from "@/components/ui/TopBar";
import { WebGLFallback } from "@/components/ui/WebGLFallback";
import { toggleAudio, toggleFullscreen } from "@/lib/actions";
import { UI, useLang } from "@/lib/i18n";
import { PLANETS } from "@/lib/planets";
import {
  detectLang,
  detectQuality,
  readStoredLang,
  readStoredQuality,
  useNebula,
} from "@/lib/store";
import { preloadPlanetTextures } from "@/lib/textures";

const SceneCanvas = dynamic(() => import("@/components/scene/SceneCanvas"), {
  ssr: false,
});

type Support = "checking" | "ok" | "none";

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) return false;
    // Release the probe context immediately.
    const lose = gl.getExtension("WEBGL_lose_context");
    lose?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function NebulaExperience() {
  const [support, setSupport] = useState<Support>("checking");
  const [mountScene, setMountScene] = useState(false);
  const [showLoader, setShowLoader] = useState(true);

  const lang = useLang();
  const assetsReady = useNebula((state) => state.assetsReady);
  const sceneReady = useNebula((state) => state.sceneReady);
  const booted = useNebula((state) => state.booted);

  /* --------------------------------------------------------------- language */
  useEffect(() => {
    const stored = readStoredLang();
    if (stored) useNebula.getState().setLang(stored);
    else useNebula.getState().setLang(detectLang());
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  /* ---------------------------------------------------------------- support */
  useEffect(() => {
    const ok = hasWebGL();
    setSupport(ok ? "ok" : "none");

    if (ok) {
      const store = useNebula.getState();
      const stored = readStoredQuality();
      if (stored) {
        store.setQuality(stored, true);
      } else {
        store.setQuality(detectQuality());
      }
    } else {
      const store = useNebula.getState();
      store.setProgress(1);
      store.boot();
    }
  }, []);

  /* ------------------------------------------------------------- textures */
  useEffect(() => {
    if (support !== "ok") return;
    let cancelled = false;

    const ids = PLANETS.map((planet) => planet.id);
    preloadPlanetTextures(ids, (value) => {
      if (cancelled) return;
      useNebula.getState().setProgress(value * 0.9);
    })
      .then(() => {
        if (cancelled) return;
        const store = useNebula.getState();
        store.setAssetsReady(true);
        store.setProgress(0.94);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const store = useNebula.getState();
        console.error("[nebula] texture generation failed", error);
        store.showToast(UI[store.lang].toast.textures);
        store.setAssetsReady(true);
        store.setProgress(0.94);
      });

    return () => {
      cancelled = true;
    };
  }, [support]);

  /* --------------------------------------------------------------- scene */
  useEffect(() => {
    if (assetsReady) setMountScene(true);
  }, [assetsReady]);

  useEffect(() => {
    if (sceneReady) useNebula.getState().setProgress(1);
  }, [sceneReady]);

  /* ---------------------------------------------------------------- boot */
  useEffect(() => {
    if (!assetsReady || !sceneReady) return;
    const timer = setTimeout(() => {
      const store = useNebula.getState();
      store.setProgress(1);
      store.boot();
    }, 650);
    return () => clearTimeout(timer);
  }, [assetsReady, sceneReady]);

  useEffect(() => {
    if (!booted) return;
    const timer = setTimeout(() => setShowLoader(false), 950);
    return () => clearTimeout(timer);
  }, [booted]);

  // Safety net: never trap the visitor behind the loader.
  useEffect(() => {
    const timer = setTimeout(() => {
      const store = useNebula.getState();
      if (!store.booted && support === "ok") {
        store.setProgress(1);
        store.boot();
      }
    }, 20000);
    return () => clearTimeout(timer);
  }, [support]);

  /* ---------------------------------------------------------- fullscreen */
  useEffect(() => {
    const sync = () => useNebula.getState().setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  /* ------------------------------------------------------------ keyboard */
  const onKey = useCallback((event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;

    const store = useNebula.getState();

    if (event.key === "Escape") {
      if (store.settingsOpen) {
        store.setSettingsOpen(false);
        return;
      }
      if (store.selected) {
        store.selectPlanet(null);
        return;
      }
      if (store.view === "galaxy") {
        store.setView("system");
      }
      return;
    }

    // `code` keeps the shortcuts working on the Russian keyboard layout too.
    if (event.key === "f" || event.key === "F" || event.code === "KeyF") {
      void toggleFullscreen();
    }
    if (event.key === "m" || event.key === "M" || event.code === "KeyM") {
      void toggleAudio();
    }
  }, []);

  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onKey]);

  /* --------------------------------------------------------------- render */
  if (support === "none") {
    return <WebGLFallback />;
  }

  return (
    <main className={`experience ${booted ? "is-ready" : ""}`}>
      <div className="scene-layer">{mountScene && <SceneCanvas />}</div>

      {mountScene && (
        <>
          <div className="ui-layer">
            <TopBar />
            <SettingsPanel />
            <PlanetPanel />
            <PlanetDock />
            <Hints />
            <Toast />
          </div>
          <div className="vignette" aria-hidden />
          <div className="grain" aria-hidden />
        </>
      )}

      <LoadingScreen visible={showLoader} />
    </main>
  );
}
