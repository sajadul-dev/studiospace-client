import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
  Camera,
  Clapperboard,
  Clock,
  Headphones,
  Lock,
  Mic,
  Music,
  Palette,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { FeaturedStudiosSection } from "@/components/home/FeaturedStudiosSection";
import { HeroSlider } from "@/components/home/HeroSlider";
import { Card, CardContent } from "@/components/ui/card";
import type { StudioCategory } from "@/types/studio";

const CATEGORY_CARDS: Array<{
  title: string;
  value: StudioCategory;
  subtitle: string;
  spec: string;
  icon: typeof Camera;
}> = [
  {
    title: "Photo Studios",
    value: "Photo Studio",
    subtitle: "Cyclorama lofts, editorial beauty rooms, and natural daylight bays.",
    spec: "Profoto & Broncolor Ready",
    icon: Camera,
  },
  {
    title: "Sound Stages",
    value: "Sound Stage",
    subtitle: "NC-20 soundproofed production floors with drive-in access and grids.",
    spec: "400A Camlock Power",
    icon: Clapperboard,
  },
  {
    title: "Podcast Rooms",
    value: "Podcast Room",
    subtitle: "Treated multi-mic broadcast booths with synced 4K multi-cam rigs.",
    spec: "Shure SM7B & RODECaster",
    icon: Mic,
  },
  {
    title: "Music Suites",
    value: "Music Suite",
    subtitle: "Neve mixing rooms, cedar live drum bays, and analog synth labs.",
    spec: "Isolated Vocal Booths",
    icon: Music,
  },
  {
    title: "Art Workshops",
    value: "Art Workshop",
    subtitle: "North-light painting lofts, etching presses, and ceramic studios.",
    spec: "Ventilated Workbenches",
    icon: Palette,
  },
];

const BOOKING_STEPS = [
  {
    step: "01",
    title: "Discover Spaces",
    description:
      "Browse studios by discipline, cyclorama dimensions, acoustic noise floor, and included grip or outboard gear.",
    icon: Search,
  },
  {
    step: "02",
    title: "Select Shoot Hours",
    description:
      "Pick your exact call-time date and session hours with live pricing breakdown including hourly rate and deposit.",
    icon: Clock,
  },
  {
    step: "03",
    title: "Book Instantly",
    description:
      "Submit conflict-checked booking requests guarded against overlapping confirmed shoots on the studio calendar.",
    icon: CalendarCheck,
  },
  {
    step: "04",
    title: "Create & Produce",
    description:
      "Load in on schedule, track host confirmations from your dashboard, and export itemized PDF studio invoices.",
    icon: Sparkles,
  },
] as const;

const TRUST_PILLARS = [
  {
    title: "Liability Protection ($2M Coverage)",
    description:
      "Every confirmed production session is backed by up to $2M in commercial general liability protection for peace of mind on set.",
    icon: ShieldCheck,
  },
  {
    title: "Verified Creator & Host Profiles",
    description:
      "Hosts and production crews authenticate via verified identity profiles with transparent past session reviews and response history.",
    icon: BadgeCheck,
  },
  {
    title: "Equipment Safety & Deposit Protection",
    description:
      "Refundable security deposits are itemized transparently on every booking invoice to protect high-value strobes, consoles, and lenses.",
    icon: Lock,
  },
  {
    title: "24/7 Production Support",
    description:
      "Dedicated shoot-day specialists assist with load-in coordination, schedule adjustments, and urgent studio resourcing.",
    icon: Headphones,
  },
] as const;

const PLATFORM_STATS = [
  { value: "$2M", label: "Liability Coverage" },
  { value: "5", label: "Creative Disciplines" },
  { value: "NC-20", label: "Acoustic Stage Rating" },
  { value: "100%", label: "Conflict-Checked Slots" },
] as const;

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Section 1 — Interactive Hero Slider (Swiper.js) */}
      <HeroSlider />

      {/* Section 2 — Featured Studios (Dynamic GET /api/studios/featured .limit(6)) */}
      <FeaturedStudiosSection />

      {/* Section 3 — Browse by Studio Categories */}
      <section className="border-y border-border bg-card/45">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                Disciplines
              </p>
              <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Browse by Studio Categories
              </h2>
            </div>
            <p className="max-w-md text-sm text-muted-foreground">
              Jump directly into purpose-built environments calibrated for your
              camera, microphone, or canvas workflow.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {CATEGORY_CARDS.map((category) => {
              const Icon = category.icon;
              return (
                <Link
                  key={category.value}
                  href={`/studios?category=${encodeURIComponent(category.value)}`}
                  className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-2xl"
                >
                  <Card className="h-full flex flex-col gap-0 rounded-2xl border border-border bg-card p-5 ring-0 shadow-xs transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-primary/50 group-hover:shadow-md">
                    <div className="flex items-center justify-between">
                      <div className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        <Icon className="size-5" />
                      </div>
                      <ArrowUpRight className="size-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                    </div>

                    <h3 className="mt-5 font-heading text-lg font-semibold text-foreground">
                      {category.title}
                    </h3>

                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {category.subtitle}
                    </p>

                    <div className="mt-auto pt-4">
                      <span className="inline-block rounded-full border border-border bg-background px-2.5 py-1 font-mono text-[11px] font-medium text-foreground/80">
                        {category.spec}
                      </span>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4 — How Booking Works */}
      <section
        id="how-it-works"
        className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              How Booking Works
            </p>
            <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Four steps from scout to wrap
            </h2>
          </div>
          <p className="max-w-md text-sm text-muted-foreground">
            Built for commercial producers and independent creators who need
            transparent rates, power specs, and conflict-free call times.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BOOKING_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.step}
                className="h-full rounded-2xl border border-border bg-card p-0 ring-0 shadow-xs transition-colors hover:border-primary/40"
              >
                <CardContent className="flex h-full flex-col p-6">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center rounded-full bg-accent px-3 py-1 font-heading text-xs font-bold tracking-[0.16em] text-accent-foreground">
                      STEP {item.step}
                    </span>
                    <div className="flex size-10 items-center justify-center rounded-xl border border-border bg-background text-foreground">
                      <Icon className="size-4 text-primary" />
                    </div>
                  </div>
                  <h3 className="mt-5 font-heading text-xl font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Section 5 — Host Guarantee & Creator Support (About Us) */}
      <section
        id="about-us"
        className="border-t border-border bg-card/45"
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            {/* Left Intro & Platform Stats */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                  Host Guarantee &amp; Creator Support
                </p>
                <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                  Engineered protection for every studio &amp; crew.
                </h2>
                <p className="text-base leading-relaxed text-muted-foreground">
                  Generic event platforms overlook strobe amperage, acoustic
                  isolation, and fragile gear liability. StudioSpace partners
                  with working stage owners and producers to safeguard every
                  booked hour.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                {PLATFORM_STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-border bg-card p-5"
                  >
                    <p className="font-heading text-3xl font-bold text-foreground">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Trust Pillars */}
            <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {TRUST_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <Card
                    key={pillar.title}
                    className="h-full rounded-2xl border border-border bg-card p-0 ring-0 shadow-xs"
                  >
                    <CardContent className="p-6 space-y-3">
                      <div className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                        <Icon className="size-5" />
                      </div>
                      <h3 className="font-heading text-lg font-semibold text-foreground">
                        {pillar.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {pillar.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
