"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarCheck,
  CheckCircle2,
  DollarSign,
  Heart,
  Loader2,
  Mail,
  MapPin,
  Shield,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { BookingModal } from "@/components/bookings/BookingModal";
import { useAuth } from "@/components/providers";
import { StudioGalleryCarousel } from "@/components/studios/StudioGalleryCarousel";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { createReview, getStudioById } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Studio, StudioReview } from "@/types/studio";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

function StudioDetailsSkeleton() {
  return (
    <div
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Loading studio details"
    >
      <Skeleton className="mb-6 h-5 w-44 rounded-full" />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <Skeleton className="aspect-[16/10] w-full rounded-3xl" />
          <div className="space-y-3">
            <Skeleton className="h-9 w-2/3 rounded-lg" />
            <Skeleton className="h-5 w-1/2 rounded-md" />
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
          </div>
          <Skeleton className="h-44 w-full rounded-2xl" />
        </div>
        <div className="lg:col-span-4">
          <Skeleton className="h-96 w-full rounded-3xl" />
        </div>
      </div>
    </div>
  );
}

function StudioDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const studioId = typeof params.id === "string" ? params.id : "";

  const { user, wishlistIds, toggleWishlist } = useAuth();

  const [detailState, setDetailState] = useState<{
    loadedId: string;
    studio: Studio | null;
    reviews: StudioReview[];
    error: string | null;
  }>({
    loadedId: "",
    studio: null,
    reviews: [],
    error: null,
  });

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [isTogglingWishlist, setIsTogglingWishlist] = useState(false);

  // Review form state
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    if (!studioId) {
      return;
    }

    let cancelled = false;

    void getStudioById(studioId)
      .then((data) => {
        if (!cancelled) {
          setDetailState({
            loadedId: studioId,
            studio: data.studio,
            reviews: data.reviews ?? [],
            error: null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setDetailState({
            loadedId: studioId,
            studio: null,
            reviews: [],
            error:
              err instanceof Error ? err.message : "Failed to load studio.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [studioId]);

  const isLoading = detailState.loadedId !== studioId;
  const studio = isLoading ? null : detailState.studio;
  const reviews = isLoading ? [] : detailState.reviews;
  const error = isLoading ? null : detailState.error;

  if (isLoading) {
    return <StudioDetailsSkeleton />;
  }

  if (error || !studio) {
    return (
      <section className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
        <Badge
          variant="secondary"
          className="mb-4 rounded-full bg-accent px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-accent-foreground"
        >
          Stage Unavailable
        </Badge>
        <h1 className="font-heading text-3xl font-bold text-foreground">
          Studio listing not found
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {error ||
            "This studio listing may have been removed by its host or moved to a different address."}
        </p>
        <Button
          render={<Link href="/studios" />}
          className="mt-6 h-11 rounded-full bg-primary px-6 font-semibold text-primary-foreground hover:bg-[#C2410C]"
        >
          <ArrowLeft className="size-4" />
          Back to Explore Studios
        </Button>
      </section>
    );
  }

  const isSaved = wishlistIds.includes(studio._id);
  const formattedRating = Number(studio.rating || 4.8).toFixed(1);

  const handleBookClick = () => {
    if (!user) {
      toast.info("Please sign in to reserve this studio.");
      router.push(
        `/login?callbackUrl=${encodeURIComponent(`/studios/${studio._id}`)}`
      );
      return;
    }
    setBookingModalOpen(true);
  };

  const handleWishlistClick = async () => {
    if (isTogglingWishlist) {
      return;
    }
    setIsTogglingWishlist(true);
    try {
      await toggleWishlist(studio._id);
    } finally {
      setIsTogglingWishlist(false);
    }
  };

  const handleReviewSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    const trimmed = reviewComment.trim();
    if (trimmed.length < 3) {
      toast.error("Please write at least a brief 3-character studio review.");
      return;
    }

    setIsSubmittingReview(true);
    try {
      const res = await createReview({
        studioId: studio._id,
        rating: reviewRating,
        comment: trimmed,
      });

      setDetailState((prev) => ({
        ...prev,
        studio: prev.studio
          ? {
              ...prev.studio,
              rating: res.studioRating,
              reviewCount: res.reviewCount,
            }
          : prev.studio,
        reviews: [res.review, ...prev.reviews],
      }));
      setReviewComment("");
      setReviewRating(5);
      toast.success("Thank you! Your studio review has been published.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not submit review."
      );
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Breadcrumb */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/studios"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Explore Studios</span>
        </Link>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isTogglingWishlist}
          onClick={() => void handleWishlistClick()}
          className={cn(
            "rounded-full px-4 transition-colors",
            isSaved && "border-primary bg-accent text-accent-foreground"
          )}
        >
          <Heart
            className={cn(
              "size-4",
              isSaved ? "fill-primary text-primary" : "text-muted-foreground"
            )}
          />
          <span>{isSaved ? "Saved to Wishlist" : "Save Studio"}</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left Main Content */}
        <div className="space-y-8 lg:col-span-8">
          {/* Gallery Carousel */}
          <StudioGalleryCarousel
            title={studio.title}
            imageUrl={studio.imageUrl}
            gallery={studio.gallery}
          />

          {/* Title & Header Meta */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge className="rounded-full bg-accent px-3.5 py-1 text-xs font-semibold text-accent-foreground">
                {studio.category}
              </Badge>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground">
                <Star className="size-3.5 fill-primary text-primary" />
                {formattedRating} ({studio.reviewCount ?? reviews.length}{" "}
                {(studio.reviewCount ?? reviews.length) === 1
                  ? "review"
                  : "reviews"}
                )
              </span>
            </div>

            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {studio.title}
            </h1>

            <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base">
              <MapPin className="size-4 shrink-0 text-primary" />
              <span>{studio.location}</span>
            </p>
          </div>

          {/* Full Specifications Grid */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <DollarSign className="size-3.5 text-primary" />
                Hourly Rate
              </div>
              <p className="mt-2 font-heading text-2xl font-bold text-foreground">
                ${studio.hourlyRate}
                <span className="text-xs font-normal text-muted-foreground">
                  /hr
                </span>
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Shield className="size-3.5 text-primary" />
                Deposit
              </div>
              <p className="mt-2 font-heading text-2xl font-bold text-foreground">
                ${studio.securityDeposit}
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Users className="size-3.5 text-primary" />
                Max Capacity
              </div>
              <p className="mt-2 font-heading text-2xl font-bold text-foreground">
                {studio.maxCapacity}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  crew
                </span>
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Star className="size-3.5 text-primary" />
                Rating
              </div>
              <p className="mt-2 font-heading text-2xl font-bold text-foreground">
                {formattedRating}
                <span className="text-xs font-normal text-muted-foreground">
                  /5.0
                </span>
              </p>
            </div>
          </div>

          {/* Overview */}
          <section className="space-y-3 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-heading text-xl font-bold text-foreground">
              Studio Overview
            </h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:text-base">
              {studio.overview}
            </p>
          </section>

          {/* Amenities & Gear List */}
          <section className="space-y-4 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-heading text-xl font-bold text-foreground">
              Included Gear &amp; Amenities
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(studio.amenities ?? []).map((amenity) => (
                <div
                  key={amenity}
                  className="flex items-center gap-2.5 rounded-xl border border-border/70 bg-background px-3.5 py-2.5 text-sm font-medium text-foreground"
                >
                  <CheckCircle2 className="size-4 shrink-0 text-primary" />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Host Profile Card */}
          <section className="rounded-2xl border border-border bg-card p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <Avatar className="size-14 border border-border">
                  {studio.ownerImage && (
                    <AvatarImage src={studio.ownerImage} alt={studio.ownerName} />
                  )}
                  <AvatarFallback className="bg-primary/15 font-heading text-base font-bold text-primary">
                    {getInitials(studio.ownerName || "Host")}
                  </AvatarFallback>
                </Avatar>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-heading text-lg font-bold text-foreground">
                      Hosted by {studio.ownerName}
                    </h3>
                    <Badge className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-accent-foreground">
                      <BadgeCheck className="mr-1 size-3.5" />
                      Verified Host
                    </Badge>
                  </div>
                  <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Mail className="size-3.5" />
                    <span>{studio.ownerEmail}</span>
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Reviews Section */}
          <section className="space-y-6 rounded-2xl border border-border bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-heading text-xl font-bold text-foreground">
                  Production Reviews
                </h2>
                <p className="text-sm text-muted-foreground">
                  Verified feedback from crews and creators who booked this stage.
                </p>
              </div>
              <Badge
                variant="secondary"
                className="rounded-full border border-border bg-background px-3 py-1 font-mono text-xs"
              >
                {reviews.length} {reviews.length === 1 ? "Review" : "Reviews"}
              </Badge>
            </div>

            {/* Review Submission Form */}
            {user ? (
              <form
                onSubmit={(e) => void handleReviewSubmit(e)}
                className="space-y-4 rounded-2xl border border-border bg-background p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-heading text-sm font-semibold text-foreground">
                    Leave a Studio Review
                  </p>
                  <div
                    className="flex items-center gap-1"
                    role="radiogroup"
                    aria-label="Star rating"
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        aria-label={`Rate ${star} out of 5 stars`}
                        className="rounded-md p-1 transition-transform hover:scale-110"
                      >
                        <Star
                          className={cn(
                            "size-5",
                            star <= reviewRating
                              ? "fill-primary text-primary"
                              : "text-muted-foreground/40"
                          )}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <Textarea
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share acoustic quality, lighting control, load-in convenience, or host support..."
                  disabled={isSubmittingReview}
                  className="rounded-xl bg-card"
                />

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="rounded-full bg-primary px-5 font-semibold text-primary-foreground hover:bg-[#C2410C]"
                  >
                    {isSubmittingReview ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        <span>Posting Review...</span>
                      </>
                    ) : (
                      <span>Publish Review</span>
                    )}
                  </Button>
                </div>
              </form>
            ) : (
              <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-border bg-background p-5 sm:flex-row sm:items-center">
                <p className="text-sm text-muted-foreground">
                  Sign in to share your production experience at {studio.title}.
                </p>
                <Button
                  variant="outline"
                  render={
                    <Link
                      href={`/login?callbackUrl=${encodeURIComponent(
                        `/studios/${studio._id}`
                      )}`}
                    />
                  }
                  className="rounded-full"
                >
                  Sign In to Review
                </Button>
              </div>
            )}

            <Separator />

            {/* Existing Reviews List */}
            {reviews.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">
                No reviews published yet. Be the first crew to review this space.
              </p>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div
                    key={review._id}
                    className="rounded-2xl border border-border/80 bg-background p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9 border border-border">
                          {review.userImage && (
                            <AvatarImage
                              src={review.userImage}
                              alt={review.userName}
                            />
                          )}
                          <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
                            {getInitials(review.userName || "U")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-heading text-sm font-semibold text-foreground">
                            {review.userName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-0.5 rounded-full bg-accent px-2.5 py-1">
                        <Star className="size-3.5 fill-primary text-primary" />
                        <span className="text-xs font-semibold text-accent-foreground">
                          {review.rating}.0
                        </span>
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {review.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Sticky Booking Sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24">
            <Card className="rounded-3xl border border-border bg-card p-6 ring-0 shadow-sm">
              <CardContent className="p-0 space-y-5">
                <div className="flex items-baseline justify-between border-b border-border pb-4">
                  <div>
                    <span className="font-heading text-3xl font-bold text-foreground">
                      ${studio.hourlyRate}
                    </span>
                    <span className="text-sm font-medium text-muted-foreground">
                      /hour
                    </span>
                  </div>

                  <div className="inline-flex items-center gap-1 text-sm font-semibold text-foreground">
                    <Star className="size-4 fill-primary text-primary" />
                    <span>{formattedRating}</span>
                  </div>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Refundable Security Deposit</span>
                    <span className="font-semibold text-foreground">
                      ${studio.securityDeposit}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Maximum Crew Capacity</span>
                    <span className="font-semibold text-foreground">
                      {studio.maxCapacity} people
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Discipline</span>
                    <span className="font-semibold text-foreground">
                      {studio.category}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-muted/45 p-3.5 text-xs leading-relaxed text-muted-foreground">
                  <p className="flex items-center gap-1.5 font-semibold text-foreground">
                    <Sparkles className="size-3.5 text-primary" />
                    Real-Time Conflict Guard
                  </p>
                  <p className="mt-1">
                    Confirmed sessions are locked against overlapping time slots.
                    You will receive an instant invoice number upon submission.
                  </p>
                </div>

                <Button
                  type="button"
                  size="lg"
                  onClick={handleBookClick}
                  className="h-12 w-full rounded-full bg-primary text-sm font-semibold text-primary-foreground shadow-md hover:bg-[#C2410C]"
                >
                  <CalendarCheck className="size-4" />
                  <span>Book Workspace Now</span>
                </Button>

                <p className="text-center text-xs text-muted-foreground">
                  Backed by $2M StudioSpace Liability Protection
                </p>
              </CardContent>
            </Card>
          </div>
        </aside>
      </div>

      <BookingModal
        studio={studio}
        open={bookingModalOpen}
        onOpenChange={setBookingModalOpen}
      />
    </div>
  );
}

export default function StudioDetailPage() {
  return (
    <Suspense fallback={<StudioDetailsSkeleton />}>
      <StudioDetailContent />
    </Suspense>
  );
}
