"use client";

import React, { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, PlusCircle } from "lucide-react";
import { Autoplay, EffectFade, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Button } from "@/components/ui/button";

interface HeroSlide {
  id: string;
  tag: string;
  spec: string;
  headline: string;
  subtext: string;
  imageUrl: string;
  imageAlt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "cyc-loft",
    tag: "Photo Studio • SoHo, NY",
    spec: "24ft Pre-Lit Cyclorama • Profoto Pro-11",
    headline: "Daylight cyclorama lofts engineered for editorial speed.",
    subtext:
      "Reserve sunlit architectural stages with calibrated strobe packs, motorized blackout shades, and freight load-in ready from your first call time.",
    imageUrl:
      "https://images.unsplash.com/photo-1554941829-202a0b2403b8?auto=format&fit=crop&w=1800&q=85",
    imageAlt: "Daylight Cyclorama Photography Loft with strobe setup",
  },
  {
    id: "sound-stage",
    tag: "Sound Stage • Burbank, CA",
    spec: "NC-20 Isolated • 400A 3-Phase Power",
    headline: "Acoustic sound stages built for commercial crews.",
    subtext:
      "Shoot clean dialogue on drive-in production floors outfitted with overhead DMX SkyPanel grids, whisper-quiet HVAC, and private client video villages.",
    imageUrl:
      "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1800&q=85",
    imageAlt: "Cinema Sound Stage set for film production",
  },
  {
    id: "podcast-lounge",
    tag: "Podcast & Mixing • Brooklyn & Nashville",
    spec: "Shure SM7B • 4K Multi-Cam • Neve Console",
    headline: "Broadcast podcast lounges & analog mixing suites on demand.",
    subtext:
      "Walk in with your crew and walk out with synced 4K ProRes angles, -65dB broadcast vocals, and hybrid Neve tracking stems.",
    imageUrl:
      "https://images.unsplash.com/photo-1589903308904-1010c2294adc?auto=format&fit=crop&w=1800&q=85",
    imageAlt: "Broadcast Podcast Suite with condenser microphones",
  },
];

function emptySubscribe() {
  return () => {};
}

function SlideContent({
  slide,
  priority,
}: {
  slide: HeroSlide;
  priority?: boolean;
}) {
  return (
    <div className="relative h-[540px] w-full sm:h-[580px] lg:h-[620px]">
      <Image
        src={slide.imageUrl}
        alt={slide.imageAlt}
        fill
        priority={priority}
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0D]/90 via-[#0B0B0D]/65 to-[#0B0B0D]/30" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D]/80 via-transparent to-transparent" />

      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-center px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/55 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-amber-300 backdrop-blur-md">
              <span className="size-2 rounded-full bg-primary" />
              {slide.tag}
            </span>
            <span className="hidden rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-xs text-stone-200 backdrop-blur-md sm:inline-block">
              {slide.spec}
            </span>
          </div>

          <h1 className="font-heading text-3xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
            {slide.headline}
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-stone-200 sm:text-base lg:text-lg">
            {slide.subtext}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              render={<Link href="/studios" />}
              size="lg"
              className="h-12 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground shadow-lg hover:bg-[#C2410C]"
            >
              <span>Explore Studios</span>
              <ArrowUpRight className="size-4" />
            </Button>

            <Button
              variant="outline"
              render={<Link href="/add-studio" />}
              size="lg"
              className="h-12 rounded-full border-white/30 bg-black/40 px-7 text-sm font-semibold text-white backdrop-blur-md hover:border-white hover:bg-white/15 hover:text-white"
            >
              <PlusCircle className="size-4" />
              <span>Host Your Space</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HeroSlider() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  return (
    <section
      aria-label="Featured Production Environments"
      className="relative w-full border-b border-border bg-[#0B0B0D]"
    >
      {mounted ? (
        <Swiper
          modules={[Autoplay, EffectFade, Navigation, Pagination]}
          effect="fade"
          loop
          navigation
          pagination={{ clickable: true }}
          autoplay={{
            delay: 5500,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
          className="studiospace-hero-swiper h-[540px] w-full sm:h-[580px] lg:h-[620px]"
        >
          {HERO_SLIDES.map((slide, index) => (
            <SwiperSlide key={slide.id} className="relative h-full w-full">
              <SlideContent slide={slide} priority={index === 0} />
            </SwiperSlide>
          ))}
        </Swiper>
      ) : (
        <SlideContent slide={HERO_SLIDES[0]} priority />
      )}
    </section>
  );
}
