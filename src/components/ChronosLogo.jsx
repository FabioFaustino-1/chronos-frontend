export default function ChronosLogo({ size = 24, showText = true }) {
  return (
    <span className="inline-flex items-center gap-gutter-sm">
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <rect x="1.5" y="1.5" width="25" height="25" rx="6" fill="#0B1120" stroke="#2D405E" strokeWidth="1.5" />
        <circle cx="14" cy="14" r="7.5" stroke="#F28C28" strokeWidth="1.75" />
        <path
          d="M14 9.5V14L17 16"
          stroke="#38BDF8"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showText && <span className="font-headline text-headline-md text-text-primary">CHRONOS</span>}
    </span>
  );
}
