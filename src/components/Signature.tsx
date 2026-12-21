export default function Signature() {
  return (
    <svg className="signature" aria-hidden="true" focusable="false">
      <g className="loops">
        <path
          pathLength="1"
          d="M4 72 C 30 20, 96 18, 104 58 C 110 94, 62 102, 58 72 C 54 40, 112 26, 146 50 C 172 68, 156 92, 138 84 C 118 74, 150 44, 196 54 C 236 62, 262 60, 300 60"
        />
      </g>
      <g className="run">
        <line className="sm" pathLength="1" x1="180" y1="36" x2="100%" y2="36" />
        <line className="lg" pathLength="1" x1="300" y1="60" x2="100%" y2="60" />
      </g>
      <g className="end">
        <circle className="sm" cx="100%" cy="36" r="5" />
        <circle className="lg" cx="100%" cy="60" r="6" />
      </g>
    </svg>
  );
}
