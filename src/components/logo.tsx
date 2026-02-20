export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <clipPath id="lens-clip">
          <circle cx="20" cy="25" r="11" />
        </clipPath>
      </defs>

      {/* Handle */}
      <line
        x1="29"
        y1="34"
        x2="43"
        y2="46"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Magnifying glass lens */}
      <circle
        cx="20"
        cy="25"
        r="12"
        stroke="currentColor"
        strokeWidth="2.5"
      />

      {/* Vector tile grid inside lens */}
      <g clipPath="url(#lens-clip)" stroke="currentColor" strokeWidth="0.75" opacity="0.3">
        <line x1="8" y1="19" x2="32" y2="19" />
        <line x1="8" y1="25" x2="32" y2="25" />
        <line x1="8" y1="31" x2="32" y2="31" />
        <line x1="14" y1="13" x2="14" y2="37" />
        <line x1="20" y1="13" x2="20" y2="37" />
        <line x1="26" y1="13" x2="26" y2="37" />
      </g>

      {/* Inspector hat - brim */}
      <ellipse cx="20" cy="13" rx="14" ry="3" fill="currentColor" />
      {/* Inspector hat - crown */}
      <path
        d="M13 13 C13.5 8 16 5.5 20 5 C24 5.5 26.5 8 27 13"
        fill="currentColor"
      />
    </svg>
  );
}
