"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CameraOff,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { StudioCard } from "@/components/studios/StudioCard";
import { StudioCardSkeleton } from "@/components/studios/StudioCardSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getStudios } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  STUDIO_CATEGORIES,
  type Studio,
  type StudioCategory,
} from "@/types/studio";

type SortOption = "newest" | "rating" | "price_asc" | "price_desc";

const SORT_LABELS: Record<SortOption, string> = {
  newest: "Newest",
  rating: "Top Rated",
  price_asc: "Price: Low to High",
  price_desc: "Price: High to Low",
};

const FILTER_PILLS: ReadonlyArray<"All" | StudioCategory> = [
  "All",
  ...STUDIO_CATEGORIES,
];

function resolveCategoryParam(raw: string | null): "All" | StudioCategory {
  if (raw && (STUDIO_CATEGORIES as readonly string[]).includes(raw)) {
    return raw as StudioCategory;
  }
  return "All";
}

function ExploreStudiosContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const selectedCategory = resolveCategoryParam(searchParams.get("category"));
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("newest");
  const [retryCount, setRetryCount] = useState(0);

  const [queryResult, setQueryResult] = useState<{
    key: string;
    studios: Studio[];
    error: string | null;
  }>({
    key: "",
    studios: [],
    error: null,
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);

    return () => {
      window.clearTimeout(timer);
    };
  }, [searchInput]);

  const queryKey = `${selectedCategory}|${debouncedSearch}|${sort}|${retryCount}`;

  useEffect(() => {
    let cancelled = false;

    void getStudios({
      category: selectedCategory,
      search: debouncedSearch,
      sort,
    })
      .then((data) => {
        if (!cancelled) {
          setQueryResult({
            key: queryKey,
            studios: data.studios ?? [],
            error: null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setQueryResult({
            key: queryKey,
            studios: [],
            error:
              err instanceof Error
                ? err.message
                : "Failed to fetch studios.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [queryKey, selectedCategory, debouncedSearch, sort]);

  const isLoading = queryResult.key !== queryKey;
  const studios = queryResult.studios;
  const error = isLoading ? null : queryResult.error;

  const handleCategoryChange = (category: "All" | StudioCategory) => {
    const params = new URLSearchParams(searchParams.toString());
    if (category === "All") {
      params.delete("category");
    } else {
      params.set("category", category);
    }
    const qs = params.toString();
    router.replace(qs ? `/studios?${qs}` : "/studios", { scroll: false });
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setSort("newest");
    router.replace("/studios", { scroll: false });
  };

  const hasActiveFilters =
    selectedCategory !== "All" ||
    debouncedSearch.length > 0 ||
    sort !== "newest";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-8 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Studio Directory
          </p>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
            Explore Production Spaces
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
            Filter verified photography lofts, NC-20 sound stages, podcast
            booths, music suites, and art workshops by location, rate, and gear.
          </p>
        </div>

        <Badge
          variant="secondary"
          className="h-8 self-start rounded-full border border-border bg-card px-4 font-mono text-xs sm:self-auto"
        >
          {isLoading
            ? "Scanning stages..."
            : `${studios.length} ${studios.length === 1 ? "Studio" : "Studios"} Found`}
        </Badge>
      </div>

      {/* Filter Bar */}
      <div className="mb-8 space-y-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by studio name, neighborhood, cyclorama, or Neve console..."
              aria-label="Search studios"
              className="h-11 rounded-xl bg-background pr-10 pl-10"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <SlidersHorizontal className="size-3.5" />
              Sort
            </span>
            <Select
              value={sort}
              onValueChange={(value) => {
                if (value) {
                  setSort(value as SortOption);
                }
              }}
            >
              <SelectTrigger className="h-11 w-48 rounded-xl bg-background">
                <SelectValue>{SORT_LABELS[sort]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="rating">Top Rated</SelectItem>
                <SelectItem value="price_asc">Price: Low to High</SelectItem>
                <SelectItem value="price_desc">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {FILTER_PILLS.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryChange(category)}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm",
                  active
                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                    : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                )}
              >
                {category}
              </button>
            );
          })}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-primary hover:underline"
            >
              <RotateCcw className="size-3.5" />
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Results Grid / Skeletons / Empty / Error */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <StudioCardSkeleton key={index} />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card px-6 py-16 text-center">
          <p className="font-heading text-xl font-semibold text-foreground">
            Unable to load studio directory
          </p>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">{error}</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => setRetryCount((c) => c + 1)}
            className="mt-6 rounded-full px-6"
          >
            <RotateCcw className="size-4" />
            Try Again
          </Button>
        </div>
      ) : studios.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card px-6 py-20 text-center">
          <div className="mb-5 flex size-16 items-center justify-center rounded-2xl border border-border bg-accent text-accent-foreground">
            <CameraOff className="size-7" />
          </div>
          <h2 className="font-heading text-2xl font-bold text-foreground">
            No matching studio stages found
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            We couldn&apos;t find a creative workspace matching your current
            search query or category filter. Clear your filters to inspect all
            available studios.
          </p>
          <Button
            type="button"
            onClick={handleResetFilters}
            className="mt-6 h-11 rounded-full bg-primary px-6 font-semibold text-primary-foreground hover:bg-[#C2410C]"
          >
            <RotateCcw className="size-4" />
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {studios.map((studio) => (
            <StudioCard key={studio._id} studio={studio} />
          ))}
        </div>
      )}
    </div>
  );
}

function ExploreStudiosSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-3 border-b border-border pb-8">
        <div className="h-4 w-28 animate-pulse rounded bg-muted" />
        <div className="h-10 w-80 animate-pulse rounded-lg bg-muted" />
      </div>
      <div className="mb-8 h-28 w-full animate-pulse rounded-2xl bg-muted" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <StudioCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

export default function ExploreStudiosPage() {
  return (
    <Suspense fallback={<ExploreStudiosSkeleton />}>
      <ExploreStudiosContent />
    </Suspense>
  );
}
