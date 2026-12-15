"use client";

import { resetToOverview } from "@/lib/actions";
import { localizedPlanet, useLang, useT } from "@/lib/i18n";
import { PLANETS } from "@/lib/planets";
import { useNebula } from "@/lib/store";
import { OrbitIcon } from "./icons";

export function PlanetDock() {
  const t = useT();
  const lang = useLang();
  const selected = useNebula((state) => state.selected);
  const selectPlanet = useNebula((state) => state.selectPlanet);
  const view = useNebula((state) => state.view);

  return (
    <nav
      className="dock"
      data-visible={view === "system"}
      aria-label={t.dock}
      aria-hidden={view !== "system"}
    >
      <button
        type="button"
        className="dock__overview"
        data-active={!selected}
        onClick={resetToOverview}
        aria-pressed={!selected}
        tabIndex={view === "system" ? 0 : -1}
      >
        <OrbitIcon />
        <span>{t.overview}</span>
      </button>

      <span className="dock__divider" aria-hidden />

      <div className="dock__list">
        {PLANETS.map((planet) => (
          <button
            key={planet.id}
            type="button"
            className="dock__item"
            data-active={selected === planet.id}
            style={{ ["--accent" as string]: planet.accent } as React.CSSProperties}
            onClick={() => selectPlanet(planet.id)}
            aria-pressed={selected === planet.id}
            tabIndex={view === "system" ? 0 : -1}
          >
            <span className="dock__dot" aria-hidden />
            <span className="dock__name">{localizedPlanet(planet.id, lang).name}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
