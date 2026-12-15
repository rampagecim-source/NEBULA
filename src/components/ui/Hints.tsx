"use client";

import { useT } from "@/lib/i18n";
import { useNebula } from "@/lib/store";

export function Hints() {
  const t = useT();
  const view = useNebula((state) => state.view);
  const selected = useNebula((state) => state.selected);

  const items: [string, string][] =
    view === "galaxy"
      ? [
          [t.hints.drag, t.hints.rotate],
          [t.hints.scroll, t.hints.zoom],
          [t.hints.esc, t.hints.backToSystem],
        ]
      : selected
        ? [
            [t.hints.drag, t.hints.orbitPlanet],
            [t.hints.scroll, t.hints.zoom],
            [t.hints.esc, t.hints.release],
          ]
        : [
            [t.hints.drag, t.hints.rotate],
            [t.hints.scroll, t.hints.zoom],
            [t.hints.click, t.hints.aPlanet],
          ];

  return (
    <div className="hints" aria-hidden>
      {items.map(([key, action]) => (
        <span key={key} className="hints__item">
          <kbd className="hints__key">{key}</kbd>
          <span>{action}</span>
        </span>
      ))}
    </div>
  );
}

export function Toast() {
  const toast = useNebula((state) => state.toast);
  return (
    <div className="toast" data-open={Boolean(toast)} role="status" aria-live="polite">
      {toast}
    </div>
  );
}
