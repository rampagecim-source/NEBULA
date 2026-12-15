import type { SVGProps } from "react";

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
};

export function SoundOnIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width="18" height="18" {...props} aria-hidden>
      <path d="M4 9.5v5a1 1 0 0 0 1 1h2.6L12 19V5L7.6 8.5H5a1 1 0 0 0-1 1Z" />
      <path d="M16 9a4.2 4.2 0 0 1 0 6" />
      <path d="M18.8 6.4a8 8 0 0 1 0 11.2" />
    </svg>
  );
}

export function SoundOffIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width="18" height="18" {...props} aria-hidden>
      <path d="M4 9.5v5a1 1 0 0 0 1 1h2.6L12 19V5L7.6 8.5H5a1 1 0 0 0-1 1Z" />
      <path d="m16.2 9.4 4.3 5.2M20.5 9.4l-4.3 5.2" />
    </svg>
  );
}

export function ExpandIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width="18" height="18" {...props} aria-hidden>
      <path d="M9 4H5.6A1.6 1.6 0 0 0 4 5.6V9" />
      <path d="M15 4h3.4A1.6 1.6 0 0 1 20 5.6V9" />
      <path d="M20 15v3.4a1.6 1.6 0 0 1-1.6 1.6H15" />
      <path d="M4 15v3.4A1.6 1.6 0 0 0 5.6 20H9" />
    </svg>
  );
}

export function CollapseIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width="18" height="18" {...props} aria-hidden>
      <path d="M9.5 4v4a1.5 1.5 0 0 1-1.5 1.5H4" />
      <path d="M14.5 4v4A1.5 1.5 0 0 0 16 9.5h4" />
      <path d="M20 14.5h-4A1.5 1.5 0 0 0 14.5 16v4" />
      <path d="M4 14.5h4A1.5 1.5 0 0 1 9.5 16v4" />
    </svg>
  );
}

export function SlidersIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width="18" height="18" {...props} aria-hidden>
      <path d="M4 8h8M16 8h4M4 16h4M12 16h8" />
      <circle cx="14" cy="8" r="2.1" />
      <circle cx="10" cy="16" r="2.1" />
    </svg>
  );
}

export function CloseIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width="16" height="16" {...props} aria-hidden>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function ArrowLeftIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width="16" height="16" {...props} aria-hidden>
      <path d="M19 12H5" />
      <path d="m11 6-6 6 6 6" />
    </svg>
  );
}

export function OrbitIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width="16" height="16" {...props} aria-hidden>
      <circle cx="12" cy="12" r="2.6" />
      <ellipse cx="12" cy="12" rx="9" ry="4.4" transform="rotate(-28 12 12)" />
    </svg>
  );
}

export function GalaxyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} width="16" height="16" {...props} aria-hidden>
      <path d="M12 12c2.8 0 5 2.2 5 5s-2.2 5-5 5-5-2.2-5-5" />
      <path d="M12 12c0-2.8 2.2-5 5-5s5 2.2 5 5" />
      <path d="M12 12C9.2 12 7 9.8 7 7s2.2-5 5-5 5 2.2 5 5" />
      <path d="M12 12c0 2.8-2.2 5-5 5s-5-2.2-5-5" />
    </svg>
  );
}
