"use client";

import { create } from "zustand";
import type { PlanetId } from "./planets";

export type Quality = "low" | "medium" | "high";
export type ViewMode = "system" | "galaxy";
export type Lang = "en" | "ru";

export interface QualityPreset {
  stars: number;
  galaxyStars: number;
  galaxyDust: number;
  nebulaLayers: number;
  dpr: number;
  segments: number;
  rings: number;
  asteroids: number;
  antialias: boolean;
}

export const QUALITY_PRESETS: Record<Quality, QualityPreset> = {
  low: {
    stars: 1600,
    galaxyStars: 26000,
    galaxyDust: 3200,
    nebulaLayers: 5,
    dpr: 1,
    segments: 28,
    rings: 64,
    asteroids: 160,
    antialias: false,
  },
  medium: {
    stars: 4600,
    galaxyStars: 62000,
    galaxyDust: 9000,
    nebulaLayers: 8,
    dpr: 1.35,
    segments: 44,
    rings: 96,
    asteroids: 380,
    antialias: true,
  },
  high: {
    stars: 9200,
    galaxyStars: 88000,
    galaxyDust: 14000,
    nebulaLayers: 11,
    dpr: 2,
    segments: 72,
    rings: 144,
    asteroids: 720,
    antialias: true,
  },
};

export const QUALITY_ORDER: Quality[] = ["low", "medium", "high"];

export interface NebulaState {
  /* lifecycle */
  progress: number;
  assetsReady: boolean;
  sceneReady: boolean;
  booted: boolean;

  /* navigation */
  view: ViewMode;
  selected: PlanetId | null;
  hovered: PlanetId | null;

  /* settings */
  quality: Quality;
  qualityLocked: boolean;
  audioOn: boolean;
  volume: number;
  isFullscreen: boolean;
  settingsOpen: boolean;
  lang: Lang;

  /* feedback */
  toast: string | null;

  /* actions */
  setProgress: (value: number) => void;
  setAssetsReady: (value: boolean) => void;
  setSceneReady: () => void;
  boot: () => void;
  selectPlanet: (id: PlanetId | null) => void;
  setHovered: (id: PlanetId | null) => void;
  setView: (view: ViewMode) => void;
  setQuality: (quality: Quality, locked?: boolean) => void;
  setAudioOn: (value: boolean) => void;
  setVolume: (value: number) => void;
  setFullscreen: (value: boolean) => void;
  setSettingsOpen: (value: boolean) => void;
  setLang: (lang: Lang) => void;
  showToast: (message: string) => void;
  clearToast: () => void;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;

export const useNebula = create<NebulaState>((set, get) => ({
  progress: 0,
  assetsReady: false,
  sceneReady: false,
  booted: false,

  view: "system",
  selected: null,
  hovered: null,

  quality: "high",
  qualityLocked: false,
  audioOn: false,
  volume: 0.55,
  isFullscreen: false,
  settingsOpen: false,
  lang: "en",

  toast: null,

  setProgress: (value) => set({ progress: Math.min(1, Math.max(0, value)) }),
  setAssetsReady: (value) => set({ assetsReady: value }),
  setSceneReady: () => set({ sceneReady: true }),
  boot: () => set({ booted: true }),

  selectPlanet: (id) =>
    set({
      selected: id,
      view: id ? "system" : get().view,
    }),

  setHovered: (id) => set({ hovered: id }),

  setView: (view) =>
    set({
      view,
      selected: view === "galaxy" ? null : get().selected,
    }),

  setQuality: (quality, locked = false) =>
    set({ quality, qualityLocked: locked ? true : get().qualityLocked }),

  setAudioOn: (value) => set({ audioOn: value }),
  setVolume: (value) => set({ volume: Math.min(1, Math.max(0, value)) }),
  setFullscreen: (value) => set({ isFullscreen: value }),
  setSettingsOpen: (value) => set({ settingsOpen: value }),
  setLang: (lang) => {
    writeStoredLang(lang);
    set({ lang });
  },

  showToast: (message) => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toast: message });
    toastTimer = setTimeout(() => {
      set({ toast: null });
      toastTimer = null;
    }, 4200);
  },

  clearToast: () => {
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = null;
    set({ toast: null });
  },
}));

/** Rough capability probe used to pick a sensible starting quality. */
export function detectQuality(): Quality {
  if (typeof window === "undefined") return "medium";

  const nav = navigator as Navigator & { deviceMemory?: number };
  const memory = nav.deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const smallScreen = Math.min(window.innerWidth, window.innerHeight) < 720;

  if (isMobile || smallScreen) {
    return memory >= 6 && cores >= 6 ? "medium" : "low";
  }
  if (memory <= 4 || cores <= 4) return "low";
  if (memory >= 8 && cores >= 8) return "high";
  return "medium";
}

const STORAGE_KEY = "nebula.quality";

export function readStoredQuality(): Quality | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === "low" || raw === "medium" || raw === "high") return raw;
  } catch {
    /* storage may be blocked */
  }
  return null;
}

export function writeStoredQuality(quality: Quality): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, quality);
  } catch {
    /* ignore */
  }
}

/* -------------------------------------------------------------------------- */
/*  Language                                                                  */
/* -------------------------------------------------------------------------- */

export const LANG_STORAGE_KEY = "nebula.lang";

export function readStoredLang(): Lang | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (raw === "en" || raw === "ru") return raw;
  } catch {
    /* storage may be blocked */
  }
  return null;
}

export function writeStoredLang(lang: Lang): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    /* ignore */
  }
}

/** Russian browsers start in Russian, everything else in English. */
export function detectLang(): Lang {
  if (typeof navigator === "undefined") return "en";
  const list = [navigator.language, ...(navigator.languages ?? [])];
  return list.some((code) => code?.toLowerCase().startsWith("ru")) ? "ru" : "en";
}
