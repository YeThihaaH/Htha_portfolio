export function ProjectVisual({
  kind,
  large = false,
}: {
  kind: string;
  large?: boolean;
}) {
  return (
    <div
      className={`project-visual ${large ? "project-visual-large" : ""}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 360 220" fill="none" role="presentation">
        {kind === "mobile" ? (
          <g stroke="currentColor" strokeWidth="1.1">
            <rect x="136" y="25" width="88" height="165" rx="13" />
            <rect x="143" y="33" width="74" height="149" rx="7" />
            <path d="M165 33v5h30v-5M171 174h18" />
            <path d="m180 77 23 9v27c0 17-23 30-23 30s-23-13-23-30V86Z" />
            <path d="m169 108 8 8 15-18" />
            <path
              className="faint-line"
              d="M35 110h85m120 0h85M78 72h42m120 76h42"
              strokeDasharray="3 5"
            />
            <circle cx="33" cy="110" r="3" />
            <circle cx="327" cy="110" r="3" />
          </g>
        ) : kind === "network" ? (
          <g stroke="currentColor" strokeWidth="1.1">
            <path
              className="faint-line"
              d="M37 110h286M65 55h230M65 165h230"
              strokeDasharray="3 5"
            />
            <path d="M35 110h50l8-17 9 38 12-61 12 83 12-43h28l9-15 11 30 12-55 12 75 12-35h100" />
            <circle cx="65" cy="55" r="4" />
            <circle cx="295" cy="165" r="4" />
            <rect x="152" y="43" width="56" height="24" rx="3" />
            <path d="M162 55h12m7 0h17M153 157h54m-44 8h34" />
          </g>
        ) : (
          <g stroke="currentColor" strokeWidth="1.1">
            <rect x="30" y="82" width="65" height="56" rx="6" />
            <path d="m49 102-7 8 7 8m27-16 7 8-7 8m-12-17-5 18M95 110h42m86 0h42" />
            <path d="m130 105 7 5-7 5m128-10 7 5-7 5" />
            <rect x="137" y="68" width="86" height="84" rx="12" />
            <path d="m167 116 8-24 17 6-8 24-17-6Z" />
            <rect x="265" y="82" width="65" height="56" rx="6" />
            <path d="m281 104 32-8-11 27-8-9-13-10Zm13 10 19-18" />
            <path
              className="faint-line"
              d="M180 35v20m0 110v20M54 62v-9h252v9M54 158v9h252v-9"
              strokeDasharray="3 5"
            />
          </g>
        )}
      </svg>
      <span className="visual-caption">
        {kind === "mobile"
          ? "ANDROID / STATIC + DYNAMIC ANALYSIS"
          : kind === "network"
            ? "CAPTURE → INSPECT → ALERT"
            : "EVENT → WORKER → NOTIFICATION"}
      </span>
    </div>
  );
}
