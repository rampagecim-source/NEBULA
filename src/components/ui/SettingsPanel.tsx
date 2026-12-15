"use client";

import { applyAudioVolume, chooseQuality, toggleAudio } from "@/lib/actions";
import { useT } from "@/lib/i18n";
import { QUALITY_ORDER, useNebula } from "@/lib/store";
import { CloseIcon, SoundOffIcon, SoundOnIcon } from "./icons";

export function SettingsPanel() {
  const t = useT();
  const open = useNebula((state) => state.settingsOpen);
  const setOpen = useNebula((state) => state.setSettingsOpen);
  const quality = useNebula((state) => state.quality);
  const qualityLocked = useNebula((state) => state.qualityLocked);
  const audioOn = useNebula((state) => state.audioOn);
  const volume = useNebula((state) => state.volume);

  if (!open) return null;

  return (
    <>
      <div className="settings-scrim" onClick={() => setOpen(false)} aria-hidden />
      <aside className="settings-panel glass" role="dialog" aria-label={t.settingsOpen}>
        <header className="settings-panel__header">
          <h2>{t.settingsTitle}</h2>
          <button
            type="button"
            className="icon-btn icon-btn--sm"
            aria-label={t.settingsClose}
            onClick={() => setOpen(false)}
          >
            <CloseIcon />
          </button>
        </header>

        <section className="settings-group">
          <h3 className="settings-group__title">{t.graphics}</h3>
          <div className="quality-list" role="radiogroup" aria-label={t.graphics}>
            {QUALITY_ORDER.map((level) => (
              <button
                key={level}
                type="button"
                role="radio"
                aria-checked={quality === level}
                className="quality-option"
                data-active={quality === level}
                onClick={() => chooseQuality(level)}
              >
                <span className="quality-option__dot" aria-hidden />
                <span className="quality-option__body">
                  <span className="quality-option__label">{t.quality[level].name}</span>
                  <span className="quality-option__copy">{t.quality[level].copy}</span>
                </span>
              </button>
            ))}
          </div>
          <p className="settings-note">{qualityLocked ? t.qualityLocked : t.qualityAuto}</p>
        </section>

        <section className="settings-group">
          <div className="settings-group__row">
            <h3 className="settings-group__title">{t.sound}</h3>
            <button
              type="button"
              className="switch"
              role="switch"
              aria-checked={audioOn}
              aria-label={t.soundSwitch}
              data-on={audioOn}
              onClick={() => void toggleAudio()}
            >
              <span className="switch__knob" aria-hidden />
            </button>
          </div>
          <div className="volume">
            <span className="volume__icon" aria-hidden>
              {audioOn ? <SoundOnIcon /> : <SoundOffIcon />}
            </span>
            <input
              className="volume__range"
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              aria-label={t.volume}
              onChange={(event) => applyAudioVolume(Number(event.target.value))}
            />
            <span className="volume__value">{Math.round(volume * 100)}</span>
          </div>
          <p className="settings-note">{t.soundNote}</p>
        </section>
      </aside>
    </>
  );
}
