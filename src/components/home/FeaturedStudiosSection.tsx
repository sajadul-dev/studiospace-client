"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, RefreshCw } from "lucide-react";
import { StudioCard } from "@/components/studios/StudioCard";
import { StudioCardSkeleton } from "@/components/studios/StudioCardSkeleton";
import { Button } from "@/components/ui/button";
import { getFeaturedStudios } from "@/lib/api";
import type { Studio } from "@/types/studio";

export function FeaturedStudiosSection() {
  const [studios, setStudios] = useState<Studio[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFeatured = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getFeaturedStudios();
      setStudios((data.studios ?? []).slice(0, 6));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load featured studios right now."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    void getFeaturedStudios()
      .then((data) => {
        if (!cancelled) {
          setStudios((data.studios ?? []).slice(0, 6));
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load featured studios right now."
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Curated Selection
          </p>
          <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Featured Production Studios
          </h2>
        </div>

        <Button
          variant="outline"
          render={<Link href="/studios" />}
          className="h-10 self-start rounded-full px-5 text-sm font-medium sm:self-auto"
        >
          <span>View All Workspaces</span>
          <ArrowRight className="size-4" />
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <StudioCardSkeleton key={index} />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-14 text-center">
          <p className="font-heading text-lg font-semibold text-foreground">
            Could not load featured studio spaces
          </p>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            {error}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => void loadFeatured()}
            className="mt-5 rounded-full"
          >
            <RefreshCw className="size-4" />
            <span>Retry</span>
          </Button>
        </div>
      ) : studios.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-14 text-center">
          <p className="font-heading text-lg font-semibold text-foreground">
            No featured studios published yet
          </p>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            Be the first host to publish a photography loft, sound stage, or
            podcast room on StudioSpace.
          </p>
          <Button
            render={<Link href="/add-studio" />}
            className="mt-5 rounded-full bg-primary text-primary-foreground hover:bg-[#C2410C]"
          >
            Host Your Space
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {studios.map((studio) => (
            <StudioCard key={studio._id} studio={studio} />
          ))}
        </div>
      )}
    </section>
  );
}
