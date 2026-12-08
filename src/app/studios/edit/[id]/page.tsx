"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/components/providers";
import { StudioForm } from "@/components/studios/StudioForm";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getStudioById } from "@/lib/api";
import type { Studio } from "@/types/studio";

function EditStudioSkeleton() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Skeleton className="mb-4 h-5 w-36 rounded-full" />
      <Skeleton className="mb-2 h-10 w-72 rounded-lg" />
      <Skeleton className="mb-8 h-5 w-96 rounded-md" />
      <Skeleton className="h-[640px] w-full rounded-3xl" />
    </div>
  );
}

function EditStudioContent() {
  const params = useParams<{ id: string }>();
  const studioId = typeof params.id === "string" ? params.id : "";
  const { user } = useAuth();

  const [state, setState] = useState<{
    loadedId: string;
    studio: Studio | null;
    error: string | null;
  }>({
    loadedId: "",
    studio: null,
    error: null,
  });

  useEffect(() => {
    if (!studioId) {
      return;
    }

    let cancelled = false;

    void getStudioById(studioId)
      .then((data) => {
        if (!cancelled) {
          setState({
            loadedId: studioId,
            studio: data.studio,
            error: null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setState({
            loadedId: studioId,
            studio: null,
            error:
              err instanceof Error ? err.message : "Failed to load studio.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [studioId]);

  if (state.loadedId !== studioId) {
    return <EditStudioSkeleton />;
  }

  if (state.error || !state.studio) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <Card className="rounded-3xl border border-border bg-card p-10">
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Studio not found
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {state.error || "This studio listing could not be loaded."}
          </p>
          <Button
            render={<Link href="/my-listings" />}
            className="mt-6 rounded-full bg-primary text-primary-foreground hover:bg-[#C2410C]"
          >
            Back to My Listings
          </Button>
        </Card>
      </div>
    );
  }

  if (user && state.studio.ownerEmail !== user.email) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <Card className="rounded-3xl border border-border bg-card p-10 space-y-4">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <ShieldAlert className="size-7" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Host Authorization Required
          </h1>
          <p className="text-sm text-muted-foreground">
            Only the original host ({state.studio.ownerEmail}) can modify this
            studio listing.
          </p>
          <Button
            render={<Link href="/my-listings" />}
            className="rounded-full bg-primary text-primary-foreground hover:bg-[#C2410C]"
          >
            Return to My Listings
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-2 border-b border-border pb-6">
        <Link
          href="/my-listings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          <span>Back to My Listings</span>
        </Link>
        <p className="pt-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Update Studio Listing
        </p>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {state.studio.title}
        </h1>
        <p className="text-sm text-muted-foreground">
          Update pricing, equipment amenities, gallery photos, and stage notes.
        </p>
      </div>

      <StudioForm mode="edit" initialStudio={state.studio} />
    </div>
  );
}

export default function EditStudioPage() {
  return (
    <ProtectedRoute>
      <Suspense fallback={<EditStudioSkeleton />}>
        <EditStudioContent />
      </Suspense>
    </ProtectedRoute>
  );
}
