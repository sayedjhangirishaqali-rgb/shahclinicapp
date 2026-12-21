const paths = {
  phone: <path d="M7.5 3h3l1.5 4.5L10 9.5a12 12 0 0 0 4.5 4.5l2-2L21 13.5v3A3.5 3.5 0 0 1 17.4 20 16 16 0 0 1 4 6.6 3.5 3.5 0 0 1 7.5 3z" />,
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.8" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4M8 15h3M13 15h3" />
    </>
  ),
  heart: <path d="M12 20.5S4 15.5 2.3 11A5.2 5.2 0 0 1 7.3 5c1.9 0 3.3 1 4.7 2.6C13.4 6 14.8 5 16.7 5a5.2 5.2 0 0 1 5 6C20 15.5 12 20.5 12 20.5z" />,
  pulse: <path d="M3 12h4l2.5-6 4 12 2.5-6h5" />,
  shield: (
    <>
      <path d="M12 3 5 5.8v5.4c0 4.6 3 7.7 7 9.3 4-1.6 7-4.7 7-9.3V5.8L12 3z" />
      <path d="m9 11.5 2 2 4-4" />
    </>
  ),
  check: <path d="m4 12.5 5 5L20 6.5" />,
  star: <path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8L12 3z" />,
  arrow: <path d="M4 12h15M13 6l6 6-6 6" />,
  pill: (
    <>
      <g transform="rotate(-45 12 12)">
        <rect x="3.5" y="8.5" width="17" height="7" rx="3.5" />
        <path d="M12 8.5v7" />
      </g>
    </>
  ),
  vitamin: (
    <>
      <path d="M10 3h4M10.5 3v5.2L5 18a2.4 2.4 0 0 0 2.1 3.5h9.8A2.4 2.4 0 0 0 19 18l-5.5-9.8V3" />
      <path d="M7.5 14h9" />
    </>
  ),
  flask: (
    <>
      <path d="M10 3h4M11 3v5l-4.8 8.5A2.4 2.4 0 0 0 8.3 20h7.4a2.4 2.4 0 0 0 2.1-3.5L13 8V3" />
      <path d="M8 14h8" />
    </>
  ),
  syringe: (
    <>
      <path d="m14 4 6 6M17 3l4 4M13 7l4 4-7.5 7.5H5V14L13 7z" />
      <path d="m15 13 4 4M4 20l1.5-1.5M3 21l.8-.8" />
    </>
  ),
  baby: (
    <>
      <circle cx="12" cy="9" r="5" />
      <path d="M9.5 10h.01M14.5 10h.01M10 13.5a3 3 0 0 0 4 0M12 4c-.5-1-.5-1.5 0-2" />
      <path d="M5 20c1.5-2.5 4-3.5 7-3.5s5.5 1 7 3.5" />
    </>
  ),
  stethoscope: (
    <>
      <path d="M6 3v5a4 4 0 0 0 8 0V3M4 3h4M12 3h4" />
      <path d="M10 12v3a5 5 0 0 0 5 5h1a5 5 0 0 0 5-5v-1" />
      <circle cx="18" cy="10" r="2.5" />
      <path d="M18 12.5V14" />
    </>
  ),
  truck: (
    <>
      <path d="M2 6h12v10H2zM14 10h4l3 3v3h-7z" />
      <circle cx="6.5" cy="18" r="1.8" />
      <circle cx="17" cy="18" r="1.8" />
    </>
  ),
  device: (
    <>
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M10 18h4" />
      <path d="M12 7v4M10 9h4" />
    </>
  ),
  cross: <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" fill="currentColor" stroke="none" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  bag: (
    <>
      <path d="M5 8h14l-1 12a2 2 0 0 1-2 1.8H8A2 2 0 0 1 6 20L5 8z" />
      <path d="M8.5 10V6a3.5 3.5 0 0 1 7 0v4" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M3 20c.8-3.2 3-5 6-5s5.2 1.8 6 5M16 5.5a3.5 3.5 0 0 1 0 6M17.5 15.3c1.8.7 3 2.3 3.5 4.7" />
    </>
  ),
  award: (
    <>
      <circle cx="12" cy="9" r="5.5" />
      <path d="m8.5 13.5-2 7 5.5-3 5.5 3-2-7M12 6.8l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2L9.1 9l2-.3L12 6.8z" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
    </>
  ),
  tag: (
    <>
      <path d="M3.5 12.5v-8a1 1 0 0 1 1-1H12l8.5 8.5-7.5 7.5L3.5 12.5z" />
      <circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.8-3.8" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  edit: (
    <>
      <path d="M4 20h4.5L20 8.5a2.1 2.1 0 0 0-3-3L5.5 17 4 20z" />
      <path d="m14.5 7 3 3" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M9 7V4.5A.5.5 0 0 1 9.5 4h5a.5.5 0 0 1 .5.5V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  print: (
    <>
      <path d="M6 9V3.5h12V9M6 18H4.5A1.5 1.5 0 0 1 3 16.5v-5A1.5 1.5 0 0 1 4.5 10h15A1.5 1.5 0 0 1 21 11.5v5a1.5 1.5 0 0 1-1.5 1.5H18" />
      <rect x="6" y="14" width="12" height="6.5" rx="1" />
    </>
  ),
  receipt: (
    <>
      <path d="M6 3h12v17.5l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4V3z" />
      <path d="M9 8h6M9 12h6" />
    </>
  ),
  wallet: (
    <>
      <path d="M4 7a3 3 0 0 1 3-3h11v3" />
      <rect x="3" y="6" width="18" height="13" rx="2.5" />
      <circle cx="16.8" cy="12.5" r="1.3" fill="currentColor" stroke="none" />
    </>
  ),
  chart: <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />,
  home: (
    <>
      <path d="m3.5 11 8.5-7 8.5 7V20a1.5 1.5 0 0 1-1.5 1.5h-5v-6h-4v6H5A1.5 1.5 0 0 1 3.5 20v-9z" />
    </>
  ),
  logout: (
    <>
      <path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M15 8l4 4-4 4M19 12H9" />
    </>
  ),
  headset: (
    <>
      <path d="M4 13a8 8 0 0 1 16 0" />
      <rect x="3" y="13" width="4" height="6" rx="1.8" />
      <rect x="17" y="13" width="4" height="6" rx="1.8" />
      <path d="M19 19a4 4 0 0 1-4 3h-2" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 11a8 8 0 0 0-14.5-4.5L4 8" />
      <path d="M4 4v4h4" />
      <path d="M4 13a8 8 0 0 0 14.5 4.5L20 16" />
      <path d="M20 20v-4h-4" />
    </>
  ),
};

export default function Icon({ name, className = "h-6 w-6" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths[name] || paths.cross}
    </svg>
  );
}
