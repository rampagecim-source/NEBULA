"use client";

import { toggleAudio, toggleFullscreen } from "@/lib/actions";
import { useLang, useT } from "@/lib/i18n";
import { useNebula } from "@/lib/store";
import {
  CollapseIcon,
  ExpandIcon,
  GalaxyIcon,
  OrbitIcon,
  SlidersIcon,
  SoundOffIcon,
  SoundOnIcon,
} from "./icons";

const LANGS = ["en", "ru"] as const;

export function TopBar() {
  const t = useT();
  const lang = useLang();
  const setLang = useNebula((state) => state.setLang);
  const view = useNebula((state) => state.view);
  const setView = useNebula((state) => state.setView);
  const audioOn = useNebula((state) => state.audioOn);
  const isFullscreen = useNebula((state) => state.isFullscreen);
  const settingsOpen = useNebula((state) => state.settingsOpen);
  const setSettingsOpen = useNebula((state) => state.setSettingsOpen);

  return (
    <header className="topbar">
      <div className="topbar__brand">
        <span className="wordmark">NEBULA</span>
        <span className="wordmark__sub">{t.brandSub}</span>
      </div>

      <div className="segmented" role="group" aria-label={t.sceneView}>
        <span className="segmented__thumb" data-mode={view} aria-hidden />
        <button
          type="button"
          className="segmented__btn"
          aria-pressed={view === "system"}
          onClick={() => setView("system")}
        >
          <OrbitIcon />
          <span>{t.system}</span>
        </button>
        <button
          type="button"
          className="segmented__btn"
          aria-pressed={view === "galaxy"}
          onClick={() => setView("galaxy")}
        >
          <GalaxyIcon />
          <span>{t.galaxy}</span>
        </button>
      </div>

      <div className="topbar__actions">
        <div className="lang-switch" role="group" aria-label={t.switcher}>
          {LANGS.map((code) => (
            <button
              key={code}
              type="button"
              className="lang-switch__btn"
              aria-pressed={lang === code}
              aria-label={code === "en" ? "English" : "Русский"}
              onClick={() => setLang(code)}
            >
              {code.toUpperCase()}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="icon-btn"
          aria-pressed={audioOn}
          aria-label={audioOn ? t.audioOn : t.audioOff}
          title={audioOn ? t.audioOn : t.audioOff}
          onClick={() => void toggleAudio()}
        >
          {audioOn ? <SoundOnIcon /> : <SoundOffIcon />}
          {audioOn && <span className="icon-btn__pulse" aria-hidden />}
        </button>

        <button
          type="button"
          className="icon-btn"
          aria-pressed={isFullscreen}
          aria-label={isFullscreen ? t.fullscreenExit : t.fullscreenEnter}
          title={isFullscreen ? t.fullscreenExit : t.fullscreenEnter}
          onClick={() => void toggleFullscreen()}
        >
          {isFullscreen ? <CollapseIcon /> : <ExpandIcon />}
        </button>

        <button
          type="button"
          className="icon-btn"
          aria-pressed={settingsOpen}
          aria-label={t.settingsOpen}
          title={t.settingsOpen}
          onClick={() => setSettingsOpen(!settingsOpen)}
        >
          <SlidersIcon />
        </button>
      </div>
    </header>
  );
}
