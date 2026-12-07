export function Icon({
  name = "arrow",
  className = "",
}: {
  name?:
    | "arrow"
    | "external"
    | "sun"
    | "moon"
    | "menu"
    | "close"
    | "github"
    | "mail";
  className?: string;
}) {
  const paths = {
    arrow: (
      <>
        <path d="M4 12h15M13 6l6 6-6 6" />
      </>
    ),
    external: (
      <>
        <path d="M7 17 17 7M7 7h10v10" />
      </>
    ),
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
      </>
    ),
    moon: <path d="M20 14.2A8.5 8.5 0 0 1 9.8 4a8.5 8.5 0 1 0 10.4 10.2Z" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    github: (
      <>
        <path d="M9 20c-4 1-4-2-6-2m12 4v-4a3.5 3.5 0 0 0-1-2.7c3-.3 6-1.5 6-6A4.7 4.7 0 0 0 19 6a4.3 4.3 0 0 0-.1-3S17.7 2.7 15 4a13 13 0 0 0-6 0C6.3 2.7 5.1 3 5.1 3A4.3 4.3 0 0 0 5 6a4.7 4.7 0 0 0-1 3.3c0 4.5 3 5.7 6 6A3.5 3.5 0 0 0 9 18v4" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 6 9 7 9-7" />
      </>
    ),
  };
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
