import React from "react";
import BrandLogo from "@/components/global/BrandLogo";
import { cn } from "@/lib/utils";

interface LoaderProps {
  size?: "sm" | "md" | "lg";
  /** Kept for call-site compatibility; shown only to screen readers. */
  label?: string;
  variant?: "blue" | "white";
}

const logoSize = {
  sm: "sm" as const,
  md: "lg" as const,
  lg: "xl" as const,
};

const Loader: React.FC<LoaderProps> = ({
  size = "md",
  label = "Loading",
}) => {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <BrandLogo
        size={logoSize[size]}
        seal
        priority
        className={cn(
          "laps-logo-pulse shadow-sm ring-1 ring-black/5",
          size === "sm" && "size-10",
          size === "md" && "size-24",
          size === "lg" && "size-32",
        )}
      />
      <span className="sr-only">{label}</span>
    </div>
  );
};

export default Loader;
