"use client";

import { getAmbience } from "./audio";
import { UI } from "./i18n";
import { readStoredQuality, useNebula, writeStoredQuality, type Quality } from "./store";

export async function toggleAudio(): Promise<void> {
  const ambience = getAmbience();
  const state = useNebula.getState();

  if (state.audioOn) {
    ambience.stop();
    state.setAudioOn(false);
    return;
  }

  try {
    await ambience.start();
    ambience.setVolume(state.volume);
    state.setAudioOn(true);
  } catch {
    state.setAudioOn(false);
    state.showToast(UI[state.lang].toast.audio);
  }
}

export function applyAudioVolume(value: number): void {
  useNebula.getState().setVolume(value);
  getAmbience().setVolume(value);
}

export async function toggleFullscreen(): Promise<void> {
  const state = useNebula.getState();
  const t = UI[state.lang];

  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      state.setFullscreen(false);
    } else if (document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen();
      state.setFullscreen(true);
    } else {
      state.showToast(t.toast.fullscreenUnsupported);
    }
  } catch {
    state.setFullscreen(Boolean(document.fullscreenElement));
    state.showToast(t.toast.fullscreenBlocked);
  }
}

export function chooseQuality(quality: Quality): void {
  const state = useNebula.getState();
  if (state.quality === quality) return;
  writeStoredQuality(quality);
  state.setQuality(quality, true);
}

export function resetToOverview(): void {
  const state = useNebula.getState();
  state.selectPlanet(null);
  state.setView("system");
}
