"use client";

import { useEffect, useState } from "react";
import { resetToOverview } from "@/lib/actions";
import { localizedPlanet, useLang, useT } from "@/lib/i18n";
import { PLANET_MAP, type PlanetId } from "@/lib/planets";
import { useNebula } from "@/lib/store";
import { ArrowLeftIcon, CloseIcon } from "./icons";

interface StatProps {
  label: string;
  value: string;
}

function Stat({ label, value }: StatProps) {
  return (
    <div className="stat">
      <dt className="stat__label">{label}</dt>
      <dd className="stat__value">{value}</dd>
    </div>
  );
}

export function PlanetPanel() {
  const t = useT();
  const lang = useLang();
  const selected = useNebula((state) => state.selected);
  const selectPlanet = useNebula((state) => state.selectPlanet);
  const [last, setLast] = useState<PlanetId>("earth");

  useEffect(() => {
    if (selected) setLast(selected);
  }, [selected]);

  const data = localizedPlanet(selected ?? last, lang);
  const isOpen = Boolean(selected);

  return (
    <aside
      className="planet-panel glass"
      data-open={isOpen}
      aria-label={isOpen ? `${data.name}` : undefined}
      aria-hidden={!isOpen}
    >
      <button
        type="button"
        className="planet-panel__close"
        aria-label={t.closeDetails}
        onClick={() => selectPlanet(null)}
        tabIndex={isOpen ? 0 : -1}
      >
        <CloseIcon />
      </button>

      <div className="planet-panel__scroll">
        <header className="planet-panel__header">
          <span className="planet-panel__eyebrow">
            <span className="planet-panel__numeral" style={{ color: PLANET_MAP[data.id].accent }}>
              {data.numeral}
            </span>
            {data.type}
          </span>
          <h2
            className="planet-panel__title"
            style={{ ["--accent" as string]: data.accent } as React.CSSProperties}
          >
            {data.name}
          </h2>
          <p className="planet-panel__tagline">{data.tagline}</p>
        </header>

        <p className="planet-panel__summary">{data.summary}</p>

        <dl className="stats">
          <Stat
            label={t.stats.radius}
            value={`${data.radiusKm.toLocaleString(lang === "ru" ? "ru-RU" : "en-US")} ${
              lang === "ru" ? "км" : "km"
            }`}
          />
          <Stat label={t.stats.fromSun} value={`${data.distanceAu} ${lang === "ru" ? "а.е." : "AU"}`} />
          <Stat label={t.stats.orbital} value={data.orbitalPeriod} />
          <Stat label={t.stats.day} value={data.dayLength} />
          <Stat label={t.stats.moons} value={String(data.moons)} />
          <Stat label={t.stats.temperature} value={data.temp} />
        </dl>

        <div className="planet-panel__chips">
          <span className="chip">{data.distanceKm}</span>
          <span className="chip">g {data.gravity}</span>
          {data.hasRings && (
            <span className="chip">{lang === "ru" ? "Система колец" : "Ring system"}</span>
          )}
        </div>

        <section className="facts">
          <h3 className="facts__title">{t.fieldNotes}</h3>
          <ul className="facts__list">
            {data.facts.map((fact) => (
              <li key={fact} className="facts__item">
                <span
                  className="facts__bullet"
                  aria-hidden
                  style={{ background: data.accent }}
                />
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <footer className="planet-panel__footer">
        <button
          type="button"
          className="ghost-btn"
          onClick={resetToOverview}
          tabIndex={isOpen ? 0 : -1}
        >
          <ArrowLeftIcon />
          {t.back}
        </button>
      </footer>
    </aside>
  );
}
