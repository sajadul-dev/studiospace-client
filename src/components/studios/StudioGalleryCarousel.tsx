"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Swiper as SwiperInstance } from "swiper";
import { Keyboard, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { cn } from "@/lib/utils";

interface StudioGalleryCarouselProps {
  title: string;
  imageUrl: string;
  gallery?: string[];
}

export function StudioGalleryCarousel({
  title,
  imageUrl,
  gallery = [],
}: StudioGalleryCarouselProps) {
  const images = Array.from(
    new Set([imageUrl, ...gallery].filter((src) => Boolean(src?.trim())))
  );

  const [swiperRef, setSwiperRef] = useState<SwiperInstance | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  if (images.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div className="group relative overflow-hidden rounded-3xl border border-border bg-muted">
        <Swiper
          modules={[Keyboard, Navigation, Pagination]}
          keyboard={{ enabled: true }}
          pagination={{ clickable: true }}
          onSwiper={setSwiperRef}
          onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
          className="aspect-[16/10] w-full"
        >
          {images.map((src, index) => (
            <SwiperSlide key={`${src}-${index}`} className="relative h-full w-full">
              <Image
                src={src}
                alt={`${title} — Studio angle ${index + 1}`}
                fill
                priority={index === 0}
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="object-cover"
              />
            </SwiperSlide>
          ))}
        </Swiper>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => swiperRef?.slidePrev()}
              disabled={activeIndex === 0}
              aria-label="Previous studio photo"
              className="absolute top-1/2 left-3.5 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md transition-all hover:border-primary hover:bg-primary disabled:opacity-35"
            >
              <ChevronLeft className="size-5" />
            </button>

            <button
              type="button"
              onClick={() => swiperRef?.slideNext()}
              disabled={activeIndex === images.length - 1}
              aria-label="Next studio photo"
              className="absolute top-1/2 right-3.5 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md transition-all hover:border-primary hover:bg-primary disabled:opacity-35"
            >
              <ChevronRight className="size-5" />
            </button>

            <div className="pointer-events-none absolute right-3.5 bottom-3.5 z-10 rounded-full border border-white/15 bg-black/65 px-3 py-1 font-mono text-xs text-white backdrop-blur-md">
              {activeIndex + 1} / {images.length}
            </div>
          </>
        )}
      </div>

      {/* Thumbnail Strip */}
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6">
          {images.map((src, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={`thumb-${src}-${index}`}
                type="button"
                onClick={() => swiperRef?.slideTo(index)}
                aria-label={`View photo ${index + 1}`}
                className={cn(
                  "relative aspect-[16/10] overflow-hidden rounded-xl border-2 transition-all",
                  isActive
                    ? "border-primary ring-2 ring-primary/25"
                    : "border-transparent opacity-70 hover:opacity-100"
                )}
              >
                <Image
                  src={src}
                  alt={`${title} thumbnail ${index + 1}`}
                  fill
                  sizes="150px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
