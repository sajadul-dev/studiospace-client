"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Heart, MapPin, Star } from "lucide-react";
import { useAuth } from "@/components/providers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Studio } from "@/types/studio";

interface StudioCardProps {
  studio: Studio;
}

export function StudioCard({ studio }: StudioCardProps) {
  const { wishlistIds, toggleWishlist } = useAuth();
  const [isToggling, setIsToggling] = useState(false);

  const isSaved = wishlistIds.includes(studio._id);
  const formattedRating = Number(studio.rating || 4.8).toFixed(1);

  const handleWishlistClick = async (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();
    event.stopPropagation();
    if (isToggling) {
      return;
    }
    setIsToggling(true);
    try {
      await toggleWishlist(studio._id);
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <Card className="group h-full flex flex-col gap-0 overflow-hidden rounded-2xl border border-border bg-card p-0 ring-0 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md">
      {/* Top Image Container (Uniform 16:10 Aspect Ratio) */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        <Link
          href={`/studios/${studio._id}`}
          aria-label={`View ${studio.title}`}
          className="block h-full w-full"
        >
          <Image
            src={studio.imageUrl}
            alt={studio.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/15" />
        </Link>

        {/* Top-Left Category Badge */}
        <Badge className="pointer-events-none absolute top-3 left-3 rounded-full border border-white/15 bg-black/65 px-3 py-1 text-[11px] font-semibold tracking-wide text-white backdrop-blur-md">
          {studio.category}
        </Badge>

        {/* Top-Right Wishlist Heart Button */}
        <button
          type="button"
          onClick={(e) => void handleWishlistClick(e)}
          disabled={isToggling}
          aria-label={
            isSaved
              ? `Remove ${studio.title} from saved studios`
              : `Save ${studio.title} to wishlist`
          }
          aria-pressed={isSaved}
          className={cn(
            "absolute top-3 right-3 flex size-9 items-center justify-center rounded-full border backdrop-blur-md transition-all",
            isSaved
              ? "border-primary bg-primary text-white shadow-sm"
              : "border-white/20 bg-black/55 text-white hover:border-primary/70 hover:bg-black/75"
          )}
        >
          <Heart
            className={cn(
              "size-4 transition-transform duration-200",
              isSaved ? "fill-current scale-105" : "group-hover:scale-105"
            )}
          />
        </button>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/studios/${studio._id}`}
            className="min-w-0 flex-1 focus-visible:outline-none focus-visible:underline"
          >
            <h3 className="line-clamp-1 font-heading text-lg font-semibold text-foreground transition-colors group-hover:text-primary">
              {studio.title}
            </h3>
          </Link>

          <div className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
            <Star className="size-3.5 fill-primary text-primary" />
            <span>{formattedRating}</span>
            <span className="text-[11px] font-normal opacity-80">
              ({studio.reviewCount ?? 0})
            </span>
          </div>
        </div>

        <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-3.5 shrink-0 text-primary/80" />
          <span className="line-clamp-1">{studio.location}</span>
        </p>

        {/* Pinned Footer Row */}
        <div className="mt-auto flex items-center justify-between border-t border-border/80 pt-4 mt-5">
          <div>
            <span className="font-heading text-xl font-bold text-foreground">
              ${studio.hourlyRate}
            </span>
            <span className="text-xs font-medium text-muted-foreground">
              /hr
            </span>
          </div>

          <Button
            render={<Link href={`/studios/${studio._id}`} />}
            size="sm"
            className="h-9 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-[#C2410C]"
          >
            <span>View Details</span>
            <ArrowUpRight className="size-3.5" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
