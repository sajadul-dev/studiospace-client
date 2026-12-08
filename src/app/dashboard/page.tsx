"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bookmark,
  Building2,
  CalendarCheck,
  Compass,
  Inbox,
  PlusCircle,
} from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/components/providers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getHostRequests,
  getMyBookings,
  getMyListings,
  getWishlist,
} from "@/lib/api";
import type { Booking, Studio } from "@/types/studio";

function DashboardContent() {
  const { user, isLoading: authLoading, wishlistIds } = useAuth();
  const userEmail = user?.email ?? "";

  const [dashState, setDashState] = useState<{
    loadedFor: string;
    listings: Studio[];
    bookings: Booking[];
    hostRequests: Booking[];
    wishlistCount: number;
    error: string | null;
  }>({
    loadedFor: "",
    listings: [],
    bookings: [],
    hostRequests: [],
    wishlistCount: 0,
    error: null,
  });

  useEffect(() => {
    if (authLoading || !userEmail) {
      return;
    }

    let cancelled = false;

    void Promise.all([
      getMyListings(),
      getMyBookings(),
      getHostRequests(),
      getWishlist(),
    ])
      .then(([listingsRes, bookingsRes, requestsRes, wishlistRes]) => {
        if (!cancelled) {
          setDashState({
            loadedFor: userEmail,
            listings: listingsRes.studios ?? [],
            bookings: bookingsRes.bookings ?? [],
            hostRequests: requestsRes.bookings ?? [],
            wishlistCount: (wishlistRes.studioIds ?? []).length,
            error: null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setDashState({
            loadedFor: userEmail,
            listings: [],
            bookings: [],
            hostRequests: [],
            wishlistCount: 0,
            error:
              err instanceof Error
                ? err.message
                : "Failed to load dashboard overview.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, userEmail]);

  const isLoading = dashState.loadedFor !== userEmail;
  const activeBookingsCount = dashState.bookings.filter(
    (b) => b.status === "Pending" || b.status === "Confirmed"
  ).length;
  const savedCount =
    wishlistIds.length > 0 ? wishlistIds.length : dashState.wishlistCount;

  const statCards = [
    {
      label: "My Listed Studios",
      value: dashState.listings.length,
      href: "/my-listings",
      icon: Building2,
    },
    {
      label: "Active Bookings",
      value: activeBookingsCount,
      href: "/my-bookings",
      icon: CalendarCheck,
    },
    {
      label: "Saved Studios",
      value: savedCount,
      href: "/wishlist",
      icon: Bookmark,
    },
    {
      label: "Total Host Requests",
      value: dashState.hostRequests.length,
      href: "/my-bookings",
      icon: Inbox,
    },
  ];

  const recentBookings = [...dashState.bookings, ...dashState.hostRequests]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Production Command Center
          </p>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Welcome, {user?.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your studio spaces, track confirmed shoot hours, and jump
            back into saved rooms.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button
            variant="outline"
            render={<Link href="/studios" />}
            className="h-10 rounded-full px-5"
          >
            <Compass className="size-4" />
            <span>Explore Studios</span>
          </Button>
          <Button
            render={<Link href="/add-studio" />}
            className="h-10 rounded-full bg-primary px-5 font-semibold text-primary-foreground hover:bg-[#C2410C]"
          >
            <PlusCircle className="size-4" />
            <span>Add New Studio</span>
          </Button>
        </div>
      </div>

      {/* Stat Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Link
                key={stat.label}
                href={stat.href}
                className="group rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Card className="h-full rounded-2xl border border-border bg-card p-6 ring-0 shadow-xs transition-all group-hover:-translate-y-0.5 group-hover:border-primary/45">
                  <CardContent className="p-0 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                        <Icon className="size-5" />
                      </div>
                      <ArrowUpRight className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />
                    </div>
                    <div>
                      <p className="font-heading text-3xl font-bold text-foreground">
                        {stat.value}
                      </p>
                      <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {stat.label}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}

      {/* Quick Shortcuts & Recent Activity */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <Card className="rounded-2xl border border-border bg-card p-6 ring-0 lg:col-span-5">
          <CardContent className="p-0 space-y-4">
            <h2 className="font-heading text-xl font-bold text-foreground">
              Quick Actions
            </h2>
            <div className="grid grid-cols-1 gap-2.5">
              <Link
                href="/add-studio"
                className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3 text-sm font-medium transition-colors hover:border-primary/50"
              >
                <span className="flex items-center gap-2.5">
                  <PlusCircle className="size-4 text-primary" />
                  Publish a New Studio Space
                </span>
                <ArrowUpRight className="size-4 text-muted-foreground" />
              </Link>
              <Link
                href="/my-listings"
                className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3 text-sm font-medium transition-colors hover:border-primary/50"
              >
                <span className="flex items-center gap-2.5">
                  <Building2 className="size-4 text-primary" />
                  Manage My Studio Listings
                </span>
                <ArrowUpRight className="size-4 text-muted-foreground" />
              </Link>
              <Link
                href="/my-bookings"
                className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3 text-sm font-medium transition-colors hover:border-primary/50"
              >
                <span className="flex items-center gap-2.5">
                  <CalendarCheck className="size-4 text-primary" />
                  View Reservations &amp; Invoices
                </span>
                <ArrowUpRight className="size-4 text-muted-foreground" />
              </Link>
              <Link
                href="/wishlist"
                className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3 text-sm font-medium transition-colors hover:border-primary/50"
              >
                <span className="flex items-center gap-2.5">
                  <Bookmark className="size-4 text-primary" />
                  Open Saved Studios Wishlist
                </span>
                <ArrowUpRight className="size-4 text-muted-foreground" />
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-border bg-card p-6 ring-0 lg:col-span-7">
          <CardContent className="p-0 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold text-foreground">
                Recent Booking Activity
              </h2>
              <Link
                href="/my-bookings"
                className="text-xs font-semibold text-primary hover:underline"
              >
                View All
              </Link>
            </div>

            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-16 rounded-xl" />
                <Skeleton className="h-16 rounded-xl" />
              </div>
            ) : dashState.error ? (
              <p className="text-sm text-destructive">{dashState.error}</p>
            ) : recentBookings.length === 0 ? (
              <div className="rounded-xl border border-border bg-background p-6 text-center text-sm text-muted-foreground">
                No recent booking activity yet. Reserve a stage or list your own
                studio to get started.
              </div>
            ) : (
              <div className="space-y-3">
                {recentBookings.map((booking) => (
                  <div
                    key={`${booking._id}-${booking.invoiceNumber}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-heading text-sm font-semibold text-foreground">
                        {booking.studioTitle}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {booking.date} &bull; {booking.startTime}–
                        {booking.endTime} &bull; {booking.invoiceNumber}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <Badge
                        variant="secondary"
                        className="rounded-full text-xs font-semibold"
                      >
                        {booking.status}
                      </Badge>
                      <span className="font-heading text-sm font-bold text-foreground">
                        ${booking.totalAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
