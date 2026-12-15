"use client";

import { useT } from "@/lib/i18n";
import { useNebula } from "@/lib/store";

function statusFor(t: ReturnType<typeof useT>, progress: number): string {
  if (progress < 0.12) return t.loader.status[0];
  if (progress < 0.55) return t.loader.status[1];
  if (progress < 0.86) return t.loader.status[2];
  if (progress < 0.995) return t.loader.status[3];
  return t.loader.status[4];
}

export function LoadingScreen({ visible }: { visible: boolean }) {
  const t = useT();
  const progress = useNebula((state) => state.progress);
  const percent = Math.round(progress * 100);

  return (
    <div className="loader" data-hidden={!visible}>
      <div className="loader__stage" aria-hidden>
        <span className="loader__ring loader__ring--a" />
        <span className="loader__ring loader__ring--b" />
        <span className="loader__ring loader__ring--c" />
        <span className="loader__star loader__star--a" />
        <span className="loader__star loader__star--b" />
        <span className="loader__core" />
      </div>

      <div className="loader__content">
        <p className="loader__eyebrow">{t.loader.eyebrow}</p>
        <h1 className="loader__wordmark">NEBULA</h1>
        <p className="loader__tagline">{t.loader.tagline}</p>

        <div
          className="loader__bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label={t.loader.loading}
        >
          <span className="loader__bar-fill" style={{ width: `${Math.max(2, percent)}%` }} />
        </div>

        <div className="loader__meta">
          <span>{statusFor(t, progress)}</span>
          <span className="loader__percent">{String(percent).padStart(3, "0")}%</span>
        </div>
      </div>
    </div>
  );
}
