import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[72vh] max-w-4xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      {/* Custom Studio Spotlight / Broken Film-Reel SVG Illustration */}
      <div className="mb-8 rounded-2xl border border-border bg-card p-6 shadow-sm">
        <svg
          viewBox="0 0 280 140"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-32 w-64 sm:h-36 sm:w-72"
          aria-hidden="true"
        >
          {/* Spotlight Cone */}
          <path
            d="M42 42 L134 14 L134 118 L42 74 Z"
            fill="#EA580C"
            fillOpacity="0.12"
          />
          {/* Studio Fresnel Lamp */}
          <rect
            x="18"
            y="40"
            width="28"
            height="34"
            rx="5"
            className="fill-card stroke-foreground"
            strokeWidth="2"
          />
          <line
            x1="32"
            y1="74"
            x2="32"
            y2="122"
            className="stroke-foreground"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <line
            x1="18"
            y1="122"
            x2="46"
            y2="122"
            className="stroke-foreground"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="46" cy="57" r="4" fill="#EA580C" />

          {/* Film Reel */}
          <circle
            cx="176"
            cy="68"
            r="38"
            className="stroke-foreground"
            strokeWidth="2.2"
          />
          <circle
            cx="176"
            cy="68"
            r="9"
            className="stroke-foreground"
            strokeWidth="2"
          />
          <circle cx="176" cy="45" r="5" className="fill-muted stroke-foreground" strokeWidth="1.5" />
          <circle cx="198" cy="60" r="5" className="fill-muted stroke-foreground" strokeWidth="1.5" />
          <circle cx="190" cy="87" r="5" className="fill-muted stroke-foreground" strokeWidth="1.5" />
          <circle cx="162" cy="87" r="5" className="fill-muted stroke-foreground" strokeWidth="1.5" />
          <circle cx="154" cy="60" r="5" className="fill-muted stroke-foreground" strokeWidth="1.5" />

          {/* Snapped Film Strip */}
          <path
            d="M210 85 C228 92, 236 112, 256 106"
            className="stroke-foreground"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="6 6"
          />
          <circle cx="258" cy="105" r="3.5" fill="#EA580C" />
        </svg>
      </div>

      <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-accent px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-accent-foreground">
        Scene 404 — Frame Missing
      </span>

      <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-5xl">
        This stage isn&apos;t on today&apos;s call sheet.
      </h1>

      <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground">
        The studio listing or production route you requested may have wrapped or
        moved to a different bay. Head back to our curated stages to find your
        next shooting space.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button
          render={<Link href="/" />}
          className="h-11 rounded-full bg-primary px-6 font-medium text-primary-foreground hover:bg-[#C2410C]"
        >
          <ArrowLeft className="size-4" />
          Return to Home
        </Button>
        <Button
          variant="outline"
          render={<Link href="/studios" />}
          className="h-11 rounded-full px-6 font-medium"
        >
          <Compass className="size-4" />
          Explore Studios
        </Button>
      </div>
    </section>
  );
}
