const PATHS = {
  search: "M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Zm5.4-2.1L21 21",
  menu: "M3 7h18M3 12h18M3 17h18",
  close: "M5 5l14 14M19 5 5 19",
  down: "m6 9 6 6 6-6",
  right: "M4 12h16m-6-6 6 6-6 6",
  left: "M20 12H4m6-6-6 6 6 6",
  pause: "M8 5v14M16 5v14",
  play: "M8 5.5v13l10.5-6.5L8 5.5Z",
  phone: "M5 3.5h3.6l1.7 4.4-2.2 1.6a12 12 0 0 0 5.4 5.4l1.6-2.2 4.4 1.7V18a2 2 0 0 1-2.2 2A16.6 16.6 0 0 1 3 5.700a2 2 0 0 1 2-2.2Z",
  mail: "M3 6h18v12H3zM3.500 6.500 12 13l8.500-6.500",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  expand: "M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5",
  up: "M12 20V4m-6 6 6-6 6 6",
  external: "M9 5H5v14h14v-4M13 5h6v6M19 5l-9 9",
} as const;
const SOCIAL = {
  Facebook: "M13.500 21v-7.800h2.700l.4-3.200h-3.100V8c0-.9.3-1.500 1.600-1.500h1.600V3.600a22 22 0 0 0-2.400-.1c-2.400 0-4 1.400-4 4.100V10H7.600v3.200h2.700V21z",
  Instagram: "M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5Zm0 1.900A3.100 3.100 0 0 0 4.900 8v8A3.100 3.100 0 0 0 8 19.100h8a3.100 3.100 0 0 0 3.100-3.100V8A3.100 3.100 0 0 0 16 4.900zM12 7.500a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9Zm0 1.900a2.600 2.600 0 1 0 0 5.200 2.600 2.600 0 0 0 0-5.200Zm4.700-3.200a1.100 1.100 0 1 1 0 2.200 1.100 1.100 0 0 1 0-2.200Z",
  LinkedIn: "M4 9h3.500v11.500H4zM5.700 3.500a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM10 9h3.300v1.600c.5-.9 1.700-1.900 3.500-1.900 3.700 0 4.200 2.400 4.200 5.500v6.300h-3.500v-5.600c0-1.300 0-3-1.900-3s-2.200 1.400-2.200 2.900v5.700H10z",
  YouTube: "M21.600 7.700c-.2-1-.9-1.700-1.800-1.900C18.200 5.400 12 5.400 12 5.400s-6.200 0-7.800.4c-.9.2-1.600.9-1.800 1.900C2 9.300 2 12 2 12s0 2.700.4 4.300c.2 1 .9 1.700 1.800 1.900 1.600.4 7.800.4 7.800.4s6.200 0 7.800-.4c.9-.2 1.600-.9 1.800-1.900.4-1.600.4-4.300.4-4.300s0-2.700-.4-4.300ZM10 15V9l5.200 3z",
  X: "M17.200 4h2.900l-6.400 7.300L21.200 20h-5.900l-4.600-6-5.300 6H2.500l6.800-7.800L2.100 4h6l4.200 5.500zm-1 14.300h1.600L7.300 5.600H5.600z",
} as const;

export type IconName = keyof typeof PATHS;
export function Icon({ name, size = 20, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={name === "play" ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={PATHS[name]} />
    </svg>
  );
}
export function SocialIcon({ name }: { name: keyof typeof SOCIAL }) {
  return <svg width={18} height={18} viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true"><path d={SOCIAL[name]} /></svg>;
}
