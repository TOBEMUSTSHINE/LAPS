import { cn } from "@/lib/utils";

export const LAPS_LOGO_SRC = "/laps-logo.jpg";

type BrandLogoProps = {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  /** Crop to the circular seal (hides the motto strip below). */
  seal?: boolean;
  alt?: string;
  priority?: boolean;
};

const sizeMap = {
  sm: "size-8",
  md: "size-12",
  lg: "size-20",
  xl: "size-28",
} as const;

export default function BrandLogo({
  className,
  size = "md",
  seal = false,
  alt = "Lead City Association of Physiotherapy Students",
  priority = false,
}: BrandLogoProps) {
  return (
    <img
      src={LAPS_LOGO_SRC}
      alt={alt}
      width={size === "xl" ? 112 : size === "lg" ? 80 : size === "md" ? 48 : 32}
      height={size === "xl" ? 112 : size === "lg" ? 80 : size === "md" ? 48 : 32}
      decoding="async"
      loading={priority ? "eager" : "lazy"}
      className={cn(
        "bg-white",
        seal
          ? "aspect-square rounded-full object-cover object-[center_34%]"
          : "rounded-2xl object-contain",
        sizeMap[size],
        className,
      )}
    />
  );
}
