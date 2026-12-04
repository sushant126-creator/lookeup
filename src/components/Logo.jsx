export default function Logo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="logo-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#a855f7" />
        </linearGradient>
      </defs>
      <path d="M24 5 L43 40 H5 Z" fill="url(#logo-gradient)" />
      <circle cx="24" cy="27" r="7" fill="none" stroke="white" strokeWidth="3" />
      <path d="M29 32 L36 39" stroke="white" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}