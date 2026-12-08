"use client";

import React, { Suspense, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/providers";
import { Skeleton } from "@/components/ui/skeleton";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

function ProtectedRouteSkeleton() {
  return (
    <div
      className="mx-auto flex min-h-[75vh] w-full max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Verifying StudioSpace session"
    >
      <div className="flex items-center justify-between border-b border-border pb-6">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <span className="size-2.5 animate-pulse rounded-full bg-primary" />
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Authenticating Studio Pass
            </span>
          </div>
          <Skeleton className="h-8 w-64 rounded-lg" />
        </div>
        <Skeleton className="h-10 w-32 rounded-full" />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-36 rounded-2xl" />
      </div>

      <Skeleton className="h-64 w-full rounded-2xl" />
    </div>
  );
}

function ProtectedRouteGuard({ children }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (isLoading || user) {
      return;
    }

    const callbackUrl = encodeURIComponent(pathname || "/dashboard");
    router.replace(`/login?callbackUrl=${callbackUrl}`);
  }, [isLoading, user, pathname, router]);

  if (isLoading || !user) {
    return <ProtectedRouteSkeleton />;
  }

  return <>{children}</>;
}

/**
 * Reload-safe route guard for private StudioSpace pages.
 * Waits for Better Auth session hydration & JWT sync before evaluating redirects.
 */
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  return (
    <Suspense fallback={<ProtectedRouteSkeleton />}>
      <ProtectedRouteGuard>{children}</ProtectedRouteGuard>
    </Suspense>
  );
}
