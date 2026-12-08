"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  CalendarX,
  CheckCircle2,
  Clock,
  Compass,
  FileDown,
  Inbox,
  Loader2,
  PlusCircle,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/components/providers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ApiError,
  getHostRequests,
  getMyBookings,
  updateBookingStatus,
} from "@/lib/api";
import { generateInvoicePdf } from "@/lib/generateInvoicePdf";
import { cn } from "@/lib/utils";
import type { Booking, BookingStatus } from "@/types/studio";

const STATUS_BADGE_CLASSES: Record<BookingStatus, string> = {
  Pending:
    "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300",
  Confirmed:
    "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  Completed:
    "border-blue-500/30 bg-blue-500/15 text-blue-700 dark:text-blue-300",
  Cancelled:
    "border-rose-500/30 bg-rose-500/15 text-rose-700 dark:text-rose-300",
};

function MyBookingsContent() {
  const { user, isLoading: authLoading } = useAuth();
  const userEmail = user?.email ?? "";

  const [bookingsState, setBookingsState] = useState<{
    loadedFor: string;
    myBookings: Booking[];
    hostRequests: Booking[];
    error: string | null;
  }>({
    loadedFor: "",
    myBookings: [],
    hostRequests: [],
    error: null,
  });

  const [cancelTarget, setCancelTarget] = useState<{
    booking: Booking;
    role: "renter" | "host";
  } | null>(null);
  const [updatingBookingId, setUpdatingBookingId] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (authLoading || !userEmail) {
      return;
    }

    let cancelled = false;

    void Promise.all([getMyBookings(), getHostRequests()])
      .then(([myData, hostData]) => {
        if (!cancelled) {
          setBookingsState({
            loadedFor: userEmail,
            myBookings: myData.bookings ?? [],
            hostRequests: hostData.bookings ?? [],
            error: null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setBookingsState({
            loadedFor: userEmail,
            myBookings: [],
            hostRequests: [],
            error:
              err instanceof Error
                ? err.message
                : "Failed to load booking records.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, userEmail]);

  const isLoading = bookingsState.loadedFor !== userEmail;
  const myBookings = bookingsState.myBookings;
  const hostRequests = bookingsState.hostRequests;
  const error = isLoading ? null : bookingsState.error;

  const applyBookingUpdate = (updated: Booking) => {
    setBookingsState((prev) => ({
      ...prev,
      myBookings: prev.myBookings.map((b) =>
        b._id === updated._id ? updated : b
      ),
      hostRequests: prev.hostRequests.map((b) =>
        b._id === updated._id ? updated : b
      ),
    }));
  };

  const handleStatusUpdate = async (
    booking: Booking,
    targetStatus: Exclude<BookingStatus, "Pending">
  ) => {
    setUpdatingBookingId(booking._id);
    try {
      const res = await updateBookingStatus(booking._id, targetStatus);
      applyBookingUpdate(res.booking);
      toast.success(`Booking ${booking.invoiceNumber} marked as ${targetStatus}.`);
      setCancelTarget(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        toast.error(err.message);
      } else {
        toast.error(
          err instanceof Error
            ? err.message
            : "Could not update booking status."
        );
      }
    } finally {
      setUpdatingBookingId(null);
    }
  };

  const handleDownloadInvoice = (booking: Booking) => {
    generateInvoicePdf(booking);
    toast.success(`Downloaded PDF invoice ${booking.invoiceNumber}.`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Schedule &amp; Invoices
          </p>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Bookings &amp; Host Requests
          </h1>
          <p className="text-sm text-muted-foreground">
            Track your upcoming studio sessions, download PDF passes, and
            manage incoming reservations on your own stages.
          </p>
        </div>

        <Button
          variant="outline"
          render={<Link href="/studios" />}
          className="h-10 self-start rounded-full px-5 sm:self-auto"
        >
          <Compass className="size-4" />
          <span>Book Another Studio</span>
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-80 rounded-xl" />
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
      ) : error ? (
        <Card className="rounded-3xl border border-border bg-card p-10 text-center">
          <p className="font-heading text-lg font-semibold text-foreground">
            Unable to load bookings
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{error}</p>
        </Card>
      ) : (
        <Tabs defaultValue="reservations" className="space-y-6">
          <TabsList className="h-11 rounded-full border border-border bg-card p-1">
            <TabsTrigger
              value="reservations"
              className="rounded-full px-5 text-sm font-semibold"
            >
              My Reservations ({myBookings.length})
            </TabsTrigger>
            <TabsTrigger
              value="host-requests"
              className="rounded-full px-5 text-sm font-semibold"
            >
              Incoming Host Requests ({hostRequests.length})
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: My Reservations */}
          <TabsContent value="reservations" className="space-y-4">
            {myBookings.length === 0 ? (
              <Card className="rounded-3xl border border-border bg-card px-6 py-16 text-center">
                <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                  <CalendarX className="size-7" />
                </div>
                <h2 className="font-heading text-2xl font-bold text-foreground">
                  No studio reservations yet
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                  Explore our verified cyclorama lofts, sound stages, and
                  podcast rooms to schedule your next shoot.
                </p>
                <Button
                  render={<Link href="/studios" />}
                  className="mt-6 h-11 rounded-full bg-primary px-6 font-semibold text-primary-foreground hover:bg-[#C2410C]"
                >
                  <Compass className="size-4" />
                  <span>Explore Studios</span>
                </Button>
              </Card>
            ) : (
              <div className="space-y-4">
                {myBookings.map((booking) => {
                  const isBusy = updatingBookingId === booking._id;
                  const canDownloadPdf =
                    booking.status === "Confirmed" ||
                    booking.status === "Completed";

                  return (
                    <Card
                      key={booking._id}
                      className="overflow-hidden rounded-2xl border border-border bg-card p-0 ring-0 shadow-xs"
                    >
                      <CardContent className="flex flex-col justify-between gap-5 p-5 lg:flex-row lg:items-center">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                          <Link
                            href={`/studios/${booking.studioId}`}
                            className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl border border-border bg-muted sm:w-36"
                          >
                            <Image
                              src={booking.studioImage}
                              alt={booking.studioTitle}
                              fill
                              sizes="160px"
                              className="object-cover"
                            />
                          </Link>

                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge
                                variant="outline"
                                className={cn(
                                  "rounded-full px-3 py-0.5 text-xs font-semibold",
                                  STATUS_BADGE_CLASSES[booking.status]
                                )}
                              >
                                {booking.status}
                              </Badge>
                              <span className="font-mono text-xs text-muted-foreground">
                                {booking.invoiceNumber}
                              </span>
                            </div>

                            <Link
                              href={`/studios/${booking.studioId}`}
                              className="block font-heading text-lg font-bold text-foreground hover:text-primary"
                            >
                              {booking.studioTitle}
                            </Link>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground sm:text-sm">
                              <span className="inline-flex items-center gap-1.5">
                                <Calendar className="size-3.5 text-primary" />
                                {booking.date}
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Clock className="size-3.5 text-primary" />
                                {booking.startTime} – {booking.endTime} (
                                {booking.totalHours}h)
                              </span>
                              <span>Host: {booking.hostName}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4 lg:border-t-0 lg:pt-0">
                          <div className="text-left lg:text-right">
                            <p className="text-xs uppercase tracking-wider text-muted-foreground">
                              Total Cost
                            </p>
                            <p className="font-heading text-2xl font-bold text-foreground">
                              ${booking.totalAmount.toLocaleString()}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {booking.status === "Pending" && (
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                disabled={isBusy}
                                onClick={() =>
                                  setCancelTarget({ booking, role: "renter" })
                                }
                                className="h-9 rounded-full px-4"
                              >
                                <XCircle className="size-3.5" />
                                <span>Cancel Booking</span>
                              </Button>
                            )}

                            {canDownloadPdf && (
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => handleDownloadInvoice(booking)}
                                className="h-9 rounded-full bg-primary px-4 font-semibold text-primary-foreground hover:bg-[#C2410C]"
                              >
                                <FileDown className="size-3.5" />
                                <span>Download Invoice (PDF)</span>
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Tab 2: Incoming Host Requests */}
          <TabsContent value="host-requests" className="space-y-4">
            {hostRequests.length === 0 ? (
              <Card className="rounded-3xl border border-border bg-card px-6 py-16 text-center">
                <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                  <Inbox className="size-7" />
                </div>
                <h2 className="font-heading text-2xl font-bold text-foreground">
                  No incoming booking requests yet
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                  When creators reserve hours at your listed studio stages, their
                  requests will appear here for confirmation.
                </p>
                <Button
                  render={<Link href="/add-studio" />}
                  className="mt-6 h-11 rounded-full bg-primary px-6 font-semibold text-primary-foreground hover:bg-[#C2410C]"
                >
                  <PlusCircle className="size-4" />
                  <span>List a Studio Space</span>
                </Button>
              </Card>
            ) : (
              <div className="space-y-4">
                {hostRequests.map((booking) => {
                  const isBusy = updatingBookingId === booking._id;

                  return (
                    <Card
                      key={booking._id}
                      className="overflow-hidden rounded-2xl border border-border bg-card p-0 ring-0 shadow-xs"
                    >
                      <CardContent className="flex flex-col justify-between gap-5 p-5 lg:flex-row lg:items-center">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                          <Link
                            href={`/studios/${booking.studioId}`}
                            className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl border border-border bg-muted sm:w-36"
                          >
                            <Image
                              src={booking.studioImage}
                              alt={booking.studioTitle}
                              fill
                              sizes="160px"
                              className="object-cover"
                            />
                          </Link>

                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge
                                variant="outline"
                                className={cn(
                                  "rounded-full px-3 py-0.5 text-xs font-semibold",
                                  STATUS_BADGE_CLASSES[booking.status]
                                )}
                              >
                                {booking.status}
                              </Badge>
                              <span className="font-mono text-xs text-muted-foreground">
                                {booking.invoiceNumber}
                              </span>
                            </div>

                            <h3 className="font-heading text-lg font-bold text-foreground">
                              {booking.studioTitle}
                            </h3>

                            <p className="text-xs font-medium text-foreground/85 sm:text-sm">
                              Creator: {booking.userName} ({booking.userEmail})
                            </p>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground sm:text-sm">
                              <span className="inline-flex items-center gap-1.5">
                                <Calendar className="size-3.5 text-primary" />
                                {booking.date}
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Clock className="size-3.5 text-primary" />
                                {booking.startTime} – {booking.endTime} (
                                {booking.totalHours}h)
                              </span>
                            </div>

                            {booking.notes && (
                              <p className="text-xs italic text-muted-foreground">
                                Note: &ldquo;{booking.notes}&rdquo;
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4 lg:border-t-0 lg:pt-0">
                          <div className="text-left lg:text-right">
                            <p className="text-xs uppercase tracking-wider text-muted-foreground">
                              Booking Value
                            </p>
                            <p className="font-heading text-2xl font-bold text-foreground">
                              ${booking.totalAmount.toLocaleString()}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {booking.status === "Pending" && (
                              <>
                                <Button
                                  type="button"
                                  size="sm"
                                  disabled={isBusy}
                                  onClick={() =>
                                    void handleStatusUpdate(booking, "Confirmed")
                                  }
                                  className="h-9 rounded-full bg-emerald-600 px-4 font-semibold text-white hover:bg-emerald-700"
                                >
                                  {isBusy ? (
                                    <Loader2 className="size-3.5 animate-spin" />
                                  ) : (
                                    <CheckCircle2 className="size-3.5" />
                                  )}
                                  <span>Confirm</span>
                                </Button>
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="sm"
                                  disabled={isBusy}
                                  onClick={() =>
                                    setCancelTarget({ booking, role: "host" })
                                  }
                                  className="h-9 rounded-full px-4"
                                >
                                  Cancel
                                </Button>
                              </>
                            )}

                            {booking.status === "Confirmed" && (
                              <>
                                <Button
                                  type="button"
                                  size="sm"
                                  disabled={isBusy}
                                  onClick={() =>
                                    void handleStatusUpdate(booking, "Completed")
                                  }
                                  className="h-9 rounded-full bg-primary px-4 font-semibold text-primary-foreground hover:bg-[#C2410C]"
                                >
                                  {isBusy ? (
                                    <Loader2 className="size-3.5 animate-spin" />
                                  ) : (
                                    <CheckCircle2 className="size-3.5" />
                                  )}
                                  <span>Complete</span>
                                </Button>
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="sm"
                                  disabled={isBusy}
                                  onClick={() =>
                                    setCancelTarget({ booking, role: "host" })
                                  }
                                  className="h-9 rounded-full px-4"
                                >
                                  Cancel
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}

      {/* Cancel Booking Confirmation Modal */}
      <Dialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open && !updatingBookingId) {
            setCancelTarget(null);
          }
        }}
      >
        <DialogContent className="rounded-2xl border-border bg-card p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-bold text-foreground">
              Cancel Studio Booking?
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Are you sure you want to cancel booking{" "}
              <span className="font-mono font-semibold text-foreground">
                {cancelTarget?.booking.invoiceNumber}
              </span>{" "}
              for{" "}
              <span className="font-semibold text-foreground">
                {cancelTarget?.booking.studioTitle}
              </span>
              ?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="-mx-6 -mb-6 mt-2 rounded-b-2xl border-t border-border bg-muted/35 px-6 py-4">
            <Button
              type="button"
              variant="outline"
              disabled={Boolean(updatingBookingId)}
              onClick={() => setCancelTarget(null)}
              className="rounded-full"
            >
              Keep Booking
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={Boolean(updatingBookingId)}
              onClick={() => {
                if (cancelTarget) {
                  void handleStatusUpdate(cancelTarget.booking, "Cancelled");
                }
              }}
              className="rounded-full"
            >
              {updatingBookingId ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Cancelling...</span>
                </>
              ) : (
                <span>Confirm Cancellation</span>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function MyBookingsPage() {
  return (
    <ProtectedRoute>
      <MyBookingsContent />
    </ProtectedRoute>
  );
}
