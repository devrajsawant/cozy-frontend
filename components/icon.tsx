import type { SVGProps } from "react";

const paths = {
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  eyeOff:
    "m3 3 18 18M10.6 5.1 12 5c6.5 0 10 7 10 7a19 19 0 0 1-3 3.8M6.2 6.2A21 21 0 0 0 2 12s3.5 7 10 7a11 11 0 0 0 5.8-1.8M9.9 9.9a3 3 0 0 0 4.2 4.2",
  heart:
    "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z",
  bag: "M5 7h14l1 14H4L5 7ZM9 8V5a3 3 0 0 1 6 0v3",
  plus: "M12 5v14M5 12h14",
  chevron: "m9 5 7 7-7 7",
  leaf: "M20 3C8 2 2 8 5 16c7 6 16 0 15-13ZM3 21 15 9M9 15v-5m0 5h5",
  bottle: "M9 3h6M12 3v4M9 7h6v3l3 3v8H6v-8l3-3V7ZM6 15h12",
  serum: "M10 2h4v5h-4zM9 7h6v4l3 3v7H6v-7l3-3V7ZM9 16h6",
  jar: "M5 8h14v4H5zM4 12h16v9H4zM8 16h8",
  bath: "M3 12h18v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-3ZM5 12V5a2 2 0 0 1 4 0v1M4 21l2-2m12 0 2 2",
  candle: "M7 10h10v11H7zM12 10V8m0-6c-4 4-2 6 0 6s4-2 0-6Z",
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  mask: "M5 4Q12 0 19 4v9q-1 6-7 9-6-3-7-9V4ZM8 9h2m4 0h2M10 16h4M12 11v2",
  gift: "M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C3 9 5 0 9 3l3 5ZM12 8c9 1 7-8 3-5l-3 5Z",
  truck:
    "M2 5h12v12H2V5ZM14 9h4l4 4v4h-8M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  mail: "M3 5h18v14H3zM3 5l9 8 9-8",
  menu: "M4 6h16M4 12h16M4 18h16",
  close: "m5 5 14 14M5 19 19 5",
};

export type IconName = keyof typeof paths;

type IconProps = SVGProps<SVGSVGElement> & { name: IconName };

export default function Icon({ name, ...props }: IconProps) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d={paths[name]} />
    </svg>
  );
}
