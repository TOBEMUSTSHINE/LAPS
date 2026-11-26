import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

type HomeIconProps = SVGProps<SVGSVGElement> & {
  strokeWidth?: number | string;
};

/** Refined home mark used anywhere “Home” appears in LAPS. */
export default function HomeIcon({
  className,
  strokeWidth = 1.85,
  ...props
}: HomeIconProps) {
  const sw = Number(strokeWidth) || 1.85;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      className={cn("shrink-0", className)}
      {...props}
    >
      <path
        d="M3.8 11.1 12 4.2l8.2 6.9"
        stroke="currentColor"
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 4.2 19.3 10.4v.2c0 .2-.08.4-.22.52L12.5 16.6a.8.8 0 0 1-1 0L4.92 10.9a.7.7 0 0 1-.22-.5v-.3L12 4.2Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M6.15 10.2V18.1c0 .88.72 1.6 1.6 1.6h8.5c.88 0 1.6-.72 1.6-1.6V10.2"
        stroke="currentColor"
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.85 19.7v-4.1c0-.75.6-1.35 1.35-1.35h1.6c.75 0 1.35.6 1.35 1.35v4.1"
        stroke="currentColor"
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.55 5.15v2.35"
        stroke="currentColor"
        strokeWidth={sw}
        strokeLinecap="round"
      />
    </svg>
  );
}
