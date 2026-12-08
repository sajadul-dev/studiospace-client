"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudioForm } from "@/components/studios/StudioForm";

export default function AddStudioPage() {
  return (
    <ProtectedRoute>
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
            Host Studio Onboarding
          </p>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Add New Studio Space
          </h1>
          <p className="text-sm text-muted-foreground">
            Publish your photography loft, sound stage, podcast room, music
            suite, or art workshop to verified StudioSpace creators.
          </p>
        </div>

        <StudioForm mode="create" />
      </div>
    </ProtectedRoute>
  );
}
