import Link from "next/link";
import { cn } from "@/lib/utils";

interface StudioLogoProps {
  className?: string;
}

/**
 * Custom architectural camera aperture / tally-light brand mark for StudioSpace.
 */
export function StudioLogo({ className }: StudioLogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg",
        className
      )}
    >
      <span className="relative flex size-9 items-center justify-center rounded-lg border border-border bg-card shadow-xs transition-colors group-hover:border-primary/60">
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="size-6"
          aria-hidden="true"
        >
          {/* Architectural viewfinder frame */}
          <path
            d="M4 9V6a2 2 0 0 1 2-2h3M23 4h3a2 2 0 0 1 2 2v3M28 23v3a2 2 0 0 1-2 2h-3M9 28H6a2 2 0 0 1-2-2v-3"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            className="text-foreground"
          />
          {/* Precision aperture ring & blades */}
          <circle
            cx="16"
            cy="16"
            r="8.25"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-foreground/85"
          />
          <path
            d="M16 7.75 19.6 14M23.1 11.9 16 12.2M23.1 20.1 19.3 14.2M16 24.25 12.4 18M8.9 20.1 16 19.8M8.9 11.9 12.7 17.8"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            className="text-foreground/70 transition-transform duration-300 origin-center group-hover:rotate-12"
          />
          {/* Cinema tally-light core */}
          <circle cx="16" cy="16" r="2.6" fill="#EA580C" />
        </svg>
      </span>
      <div className="flex flex-col leading-none">
        <span className="font-heading text-lg font-bold tracking-tight text-foreground">
          Studio<span className="text-primary">Space</span>
        </span>
        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Production Marketplace
        </span>
      </div>
    </Link>
  );
}
