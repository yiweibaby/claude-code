function IconBase({ children, className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  );
}

export function DashboardIcon({ className }) {
  return (
    <IconBase className={className}>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </IconBase>
  );
}

export function CreatorsIcon({ className }) {
  return (
    <IconBase className={className}>
      <circle cx="9" cy="7" r="3.25" />
      <path d="M3.5 20c0-3.5 2.5-6 5.5-6s5.5 2.5 5.5 6" />
      <circle cx="17.5" cy="8.5" r="2.25" />
      <path d="M15 20c0-2.6 1.3-4.6 3-5.4" />
    </IconBase>
  );
}

export function AssetsIcon({ className }) {
  return (
    <IconBase className={className}>
      <rect x="3" y="4" width="18" height="13" rx="2" />
      <circle cx="8" cy="9.5" r="1.5" />
      <path d="M3 15l5-4 4 3 3-2.5 6 5.5" />
    </IconBase>
  );
}

export function BrandContentIcon({ className }) {
  return (
    <IconBase className={className}>
      <path d="M3 10v4a1 1 0 0 0 1 1h2l5 4V5l-5 4H4a1 1 0 0 0-1 1z" />
      <path d="M15 8a4 4 0 0 1 0 8" />
      <path d="M18 5a8 8 0 0 1 0 14" />
    </IconBase>
  );
}

export function BizPartnersIcon({ className }) {
  return (
    <IconBase className={className}>
      <path d="M9 12h6" />
      <path d="M8 8H6a4 4 0 0 0 0 8h2" />
      <path d="M16 8h2a4 4 0 0 1 0 8h-2" />
    </IconBase>
  );
}

export function InsightsIcon({ className }) {
  return (
    <IconBase className={className}>
      <path d="M4 20V10" />
      <path d="M10 20V4" />
      <path d="M16 20v-7" />
      <path d="M3 20h18" />
    </IconBase>
  );
}

export function GripIcon({ className }) {
  return (
    <IconBase className={className}>
      <circle cx="9" cy="6" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="6" r="1" fill="currentColor" stroke="none" />
      <circle cx="9" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="9" cy="18" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="18" r="1" fill="currentColor" stroke="none" />
    </IconBase>
  );
}

export function SopIcon({ className }) {
  return (
    <IconBase className={className}>
      <rect x="6" y="4" width="12" height="17" rx="2" />
      <path d="M9 4V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1" />
      <path d="M9 10h6" />
      <path d="M9 14h6" />
      <path d="M9 18h3" />
    </IconBase>
  );
}
