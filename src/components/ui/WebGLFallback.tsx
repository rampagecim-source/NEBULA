"use client";

import { useT } from "@/lib/i18n";

export function WebGLFallback() {
  const t = useT();

  return (
    <div className="fallback">
      <div className="fallback__glow" aria-hidden />
      <div className="fallback__card glass">
        <p className="fallback__eyebrow">{t.fallback.eyebrow}</p>
        <h1 className="fallback__title">NEBULA</h1>
        <p className="fallback__reason">{t.fallback.reason}</p>
        <p className="fallback__body">{t.fallback.body}</p>
        <ul className="fallback__list">
          {t.fallback.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
        <button
          type="button"
          className="ghost-btn ghost-btn--solid"
          onClick={() => window.location.reload()}
        >
          {t.fallback.retry}
        </button>
      </div>
    </div>
  );
}
