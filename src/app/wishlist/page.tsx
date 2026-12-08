"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Compass, Heart } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/components/providers";
import { StudioCard } from "@/components/studios/StudioCard";
import { StudioCardSkeleton } from "@/components/studios/StudioCardSkeleton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getWishlist } from "@/lib/api";
import type { Studio } from "@/types/studio";

function WishlistContent() {
  const { user, isLoading: authLoading, wishlistIds } = useAuth();
  const userEmail = user?.email ?? "";

  const [wishlistState, setWishlistState] = useState<{
    loadedFor: string;
    studios: Studio[];
    error: string | null;
  }>({
    loadedFor: "",
    studios: [],
    error: null,
  });

  useEffect(() => {
    if (authLoading || !userEmail) {
      return;
    }

    let cancelled = false;

    void getWishlist()
      .then((data) => {
        if (!cancelled) {
          setWishlistState({
            loadedFor: userEmail,
            studios: data.studios ?? [],
            error: null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setWishlistState({
            loadedFor: userEmail,
            studios: [],
            error:
              err instanceof Error
                ? err.message
                : "Failed to load saved studios.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, userEmail]);

  const isLoading = wishlistState.loadedFor !== userEmail;
  const savedStudios = wishlistState.studios.filter((studio) =>
    wishlistIds.includes(studio._id)
  );
  const error = isLoading ? null : wishlistState.error;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Shortlist
          </p>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Saved Studios
          </h1>
          <p className="text-sm text-muted-foreground">
            Compare daylight lofts, sound stages, and recording rooms saved for
            your upcoming productions.
          </p>
        </div>

        <Button
          variant="outline"
          render={<Link href="/studios" />}
          className="h-10 self-start rounded-full px-5 sm:self-auto"
        >
          <Compass className="size-4" />
          <span>Explore More Studios</span>
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <StudioCardSkeleton key={idx} />
          ))}
        </div>
      ) : error ? (
        <Card className="rounded-3xl border border-border bg-card p-10 text-center">
          <p className="font-heading text-lg font-semibold text-foreground">
            Unable to load wishlist
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{error}</p>
        </Card>
      ) : savedStudios.length === 0 ? (
        <Card className="rounded-3xl border border-border bg-card px-6 py-16 text-center">
          <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <Heart className="size-7" />
          </div>
          <h2 className="font-heading text-2xl font-bold text-foreground">
            Your studio shortlist is empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Tap the heart icon on any photography loft, sound stage, or podcast
            room to save it here for quick booking.
          </p>
          <Button
            render={<Link href="/studios" />}
            className="mt-6 h-11 rounded-full bg-primary px-6 font-semibold text-primary-foreground hover:bg-[#C2410C]"
          >
            <Compass className="size-4" />
            <span>Browse All Studios</span>
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {savedStudios.map((studio) => (
            <StudioCard key={studio._id} studio={studio} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function WishlistPage() {
  return (
    <ProtectedRoute>
      <WishlistContent />
    </ProtectedRoute>
  );
}
