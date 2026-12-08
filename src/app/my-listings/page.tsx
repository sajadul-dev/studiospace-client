"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Building2,
  Edit3,
  Eye,
  Loader2,
  MapPin,
  PlusCircle,
  Trash2,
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
import { deleteStudio, getMyListings } from "@/lib/api";
import type { Studio } from "@/types/studio";

function MyListingsContent() {
  const { user, isLoading: authLoading } = useAuth();
  const [fetchState, setFetchState] = useState<{
    loadedFor: string;
    studios: Studio[];
    error: string | null;
  }>({
    loadedFor: "",
    studios: [],
    error: null,
  });

  const [deleteTarget, setDeleteTarget] = useState<Studio | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const userEmail = user?.email ?? "";

  useEffect(() => {
    if (authLoading || !userEmail) {
      return;
    }

    let cancelled = false;

    void getMyListings()
      .then((data) => {
        if (!cancelled) {
          setFetchState({
            loadedFor: userEmail,
            studios: data.studios ?? [],
            error: null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setFetchState({
            loadedFor: userEmail,
            studios: [],
            error:
              err instanceof Error
                ? err.message
                : "Failed to load your studio listings.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, userEmail]);

  const isLoading = fetchState.loadedFor !== userEmail;
  const studios = fetchState.studios;
  const error = isLoading ? null : fetchState.error;

  const handleConfirmDelete = async () => {
    if (!deleteTarget) {
      return;
    }

    const targetId = deleteTarget._id;
    setIsDeleting(true);

    try {
      await deleteStudio(targetId);
      setFetchState((prev) => ({
        ...prev,
        studios: prev.studios.filter((s) => s._id !== targetId),
      }));
      toast.success(`"${deleteTarget.title}" removed from StudioSpace.`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete studio listing."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Host Portfolio
          </p>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            My Studio Listings
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage hourly rates, included gear, and availability for your
            published stages.
          </p>
        </div>

        <Button
          render={<Link href="/add-studio" />}
          className="h-11 self-start rounded-full bg-primary px-6 font-semibold text-primary-foreground hover:bg-[#C2410C] sm:self-auto"
        >
          <PlusCircle className="size-4" />
          <span>Add New Studio</span>
        </Button>
      </div>

      {/* Loading */}
      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <Card className="rounded-3xl border border-border bg-card p-10 text-center">
          <p className="font-heading text-lg font-semibold text-foreground">
            Unable to load listings
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{error}</p>
        </Card>
      ) : studios.length === 0 ? (
        <Card className="rounded-3xl border border-border bg-card px-6 py-16 text-center">
          <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <Building2 className="size-7" />
          </div>
          <h2 className="font-heading text-2xl font-bold text-foreground">
            No studio listings published yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Turn downtime in your photography loft, sound stage, or podcast room
            into steady production bookings.
          </p>
          <Button
            render={<Link href="/add-studio" />}
            className="mt-6 h-11 rounded-full bg-primary px-6 font-semibold text-primary-foreground hover:bg-[#C2410C]"
          >
            <PlusCircle className="size-4" />
            <span>List Your First Studio</span>
          </Button>
        </Card>
      ) : (
        <>
          {/* Desktop Responsive Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-xs md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/45 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-4">Studio</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Location</th>
                  <th className="px-5 py-4">Hourly Rate</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {studios.map((studio) => (
                  <tr
                    key={studio._id}
                    className="transition-colors hover:bg-muted/25"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3.5">
                        <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                          <Image
                            src={studio.imageUrl}
                            alt={studio.title}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-heading font-semibold text-foreground">
                            {studio.title}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Capacity: {studio.maxCapacity} crew &bull; Deposit: $
                            {studio.securityDeposit}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <Badge className="rounded-full bg-accent text-xs font-semibold text-accent-foreground">
                        {studio.category}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-3.5 text-primary" />
                        {studio.location}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-heading font-bold text-foreground">
                      ${studio.hourlyRate}/hr
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          render={<Link href={`/studios/${studio._id}`} />}
                          className="rounded-full"
                        >
                          <Eye className="size-3.5" />
                          <span>View</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          render={<Link href={`/studios/edit/${studio._id}`} />}
                          className="rounded-full"
                        >
                          <Edit3 className="size-3.5" />
                          <span>Update</span>
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => setDeleteTarget(studio)}
                          className="rounded-full"
                        >
                          <Trash2 className="size-3.5" />
                          <span>Delete</span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Stack */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {studios.map((studio) => (
              <Card
                key={studio._id}
                className="overflow-hidden rounded-2xl border border-border bg-card p-0 ring-0"
              >
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center gap-3.5">
                    <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                      <Image
                        src={studio.imageUrl}
                        alt={studio.title}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <Badge className="rounded-full bg-accent text-[11px] font-semibold text-accent-foreground">
                        {studio.category}
                      </Badge>
                      <h3 className="truncate font-heading text-base font-bold text-foreground">
                        {studio.title}
                      </h3>
                      <p className="truncate text-xs text-muted-foreground">
                        {studio.location} &bull; ${studio.hourlyRate}/hr
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      render={<Link href={`/studios/${studio._id}`} />}
                      className="flex-1 rounded-full"
                    >
                      <Eye className="size-3.5" />
                      View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      render={<Link href={`/studios/edit/${studio._id}`} />}
                      className="flex-1 rounded-full"
                    >
                      <Edit3 className="size-3.5" />
                      Update
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => setDeleteTarget(studio)}
                      className="flex-1 rounded-full"
                    >
                      <Trash2 className="size-3.5" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Custom Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setDeleteTarget(null);
          }
        }}
      >
        <DialogContent className="rounded-2xl border-border bg-card p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-bold text-foreground">
              Delete Studio Listing?
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Are you sure you want to remove{" "}
              <span className="font-semibold text-foreground">
                {deleteTarget?.title}
              </span>
              ? This action permanently removes the studio from StudioSpace
              search results.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="-mx-6 -mb-6 mt-2 rounded-b-2xl border-t border-border bg-muted/35 px-6 py-4">
            <Button
              type="button"
              variant="outline"
              disabled={isDeleting}
              onClick={() => setDeleteTarget(null)}
              className="rounded-full"
            >
              Keep Studio
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={() => void handleConfirmDelete()}
              className="rounded-full"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Deleting...</span>
                </>
              ) : (
                <span>Confirm Delete</span>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function MyListingsPage() {
  return (
    <ProtectedRoute>
      <MyListingsContent />
    </ProtectedRoute>
  );
}
