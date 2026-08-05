export default function BlueprintArt() {
  return (
    <svg
      className="blueprint"
      viewBox="0 0 420 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Blueprint-style floor plan illustration"
    >
      {/* outer walls */}
      <rect x="30" y="30" width="360" height="300" stroke="currentColor" strokeWidth="2" />
      {/* room dividers */}
      <path d="M30 170 H230" stroke="currentColor" strokeWidth="1.5" />
      <path d="M230 30 V330" stroke="currentColor" strokeWidth="1.5" />
      <path d="M230 230 H390" stroke="currentColor" strokeWidth="1.5" />
      <path d="M310 230 V330" stroke="currentColor" strokeWidth="1.5" />

      {/* door swings */}
      <path d="M30 170 A40 40 0 0 1 70 210" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
      <path d="M230 130 A36 36 0 0 0 266 166" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
      <path d="M310 230 A30 30 0 0 1 340 260" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />

      {/* room labels */}
      <text x="60" y="105" fontSize="10" letterSpacing="1.5" fill="currentColor" opacity="0.75">
        BEDROOM
      </text>
      <text x="270" y="90" fontSize="10" letterSpacing="1.5" fill="currentColor" opacity="0.75">
        LIVING
      </text>
      <text x="60" y="255" fontSize="10" letterSpacing="1.5" fill="currentColor" opacity="0.75">
        KITCHEN
      </text>
      <text x="330" y="290" fontSize="10" letterSpacing="1.5" fill="currentColor" opacity="0.75">
        BATH
      </text>

      {/* dimension ticks along the top */}
      <g stroke="currentColor" strokeWidth="1" opacity="0.6">
        <path d="M30 14 V22" />
        <path d="M230 14 V22" />
        <path d="M390 14 V22" />
        <path d="M30 18 H390" />
      </g>
      <text x="195" y="12" fontSize="9" fill="currentColor" opacity="0.6" textAnchor="middle">
        38'-0"
      </text>

      {/* compass rose, signature detail */}
      <g transform="translate(360,60)">
        <circle r="22" stroke="currentColor" strokeWidth="1" opacity="0.55" />
        <path d="M0 -22 V22 M-22 0 H22" stroke="currentColor" strokeWidth="0.75" opacity="0.4" />
        <path d="M0 -16 L5 0 L0 16 L-5 0 Z" fill="currentColor" opacity="0.8" />
        <text x="0" y="-27" fontSize="8" fill="currentColor" textAnchor="middle" opacity="0.7">
          N
        </text>
      </g>
    </svg>
  );
}
