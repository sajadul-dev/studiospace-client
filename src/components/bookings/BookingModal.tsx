"use client";

import React, { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Calendar,
  Clock,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, createBooking } from "@/lib/api";
import type { Studio } from "@/types/studio";

interface BookingModalProps {
  studio: Studio;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const START_HOURS = Array.from({ length: 14 }, (_, idx) => 8 + idx); // 08:00 .. 21:00
const ALL_END_HOURS = Array.from({ length: 14 }, (_, idx) => 9 + idx); // 09:00 .. 22:00

function formatHour(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}

function getLocalTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function emptySubscribe() {
  return () => {};
}

export function BookingModal({
  studio,
  open,
  onOpenChange,
}: BookingModalProps) {
  const router = useRouter();

  const minDate = useSyncExternalStore(
    emptySubscribe,
    getLocalTodayIso,
    () => ""
  );
  const [selectedDate, setSelectedDate] = useState("");
  const date = selectedDate || minDate;
  const [startHour, setStartHour] = useState<number>(10);
  const [endHour, setEndHour] = useState<number>(14);
  const [notes, setNotes] = useState("");
  const [conflictError, setConflictError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setConflictError(null);
      setFormError(null);
    }
    onOpenChange(nextOpen);
  };

  const validEndHours = ALL_END_HOURS.filter((hour) => hour > startHour);

  const handleStartHourChange = (value: string | null) => {
    if (!value) {
      return;
    }
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) {
      return;
    }
    setStartHour(parsed);
    setConflictError(null);
    if (endHour <= parsed) {
      setEndHour(Math.min(parsed + 2, 22));
    }
  };

  const handleEndHourChange = (value: string | null) => {
    if (!value) {
      return;
    }
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) {
      return;
    }
    setEndHour(parsed);
    setConflictError(null);
  };

  const totalHours = Math.max(1, endHour - startHour);
  const sessionSubtotal = totalHours * studio.hourlyRate;
  const totalEstimatedCost = sessionSubtotal + studio.securityDeposit;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setConflictError(null);
    setFormError(null);

    if (!date) {
      const msg = "Please choose a shoot date.";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    if (minDate && date < minDate) {
      const msg = "Please select today or a future shoot date.";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    if (endHour <= startHour) {
      const msg = "End time must be strictly after start time.";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    setIsSubmitting(true);
    try {
      await createBooking({
        studioId: studio._id,
        date,
        startTime: formatHour(startHour),
        endTime: formatHour(endHour),
        notes: notes.trim(),
      });

      toast.success("Booking submitted as Pending!");
      onOpenChange(false);
      router.push("/my-bookings");
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setConflictError(error.message);
        toast.error(error.message);
      } else {
        const message =
          error instanceof Error
            ? error.message
            : "Could not complete booking request.";
        setFormError(message);
        toast.error(message);
      }
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-border bg-card p-6 sm:max-w-lg">
        <DialogHeader className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Reserve Studio Hours
          </p>
          <DialogTitle className="font-heading text-xl font-bold text-foreground">
            {studio.title}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {studio.location} &bull; ${studio.hourlyRate}/hr
          </DialogDescription>
        </DialogHeader>

        {/* Challenge 2 — Double-Booking 409 Conflict Banner */}
        {conflictError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border-2 border-red-500/70 bg-red-500/10 p-3.5 text-sm text-red-700 dark:text-red-300"
          >
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-red-600 dark:text-red-400" />
            <div className="space-y-0.5">
              <p className="font-semibold">Time Slot Unavailable (409 Conflict)</p>
              <p className="leading-snug">{conflictError}</p>
            </div>
          </div>
        )}

        {formError && (
          <div
            role="alert"
            className="rounded-xl border border-destructive/50 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Shoot Date */}
          <div className="space-y-1.5">
            <label
              htmlFor="booking-date"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-foreground"
            >
              <Calendar className="size-3.5 text-primary" />
              Shoot Date
            </label>
            <Input
              id="booking-date"
              type="date"
              min={minDate}
              value={date}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setConflictError(null);
              }}
              disabled={isSubmitting}
              className="h-11 rounded-xl bg-background"
              required
            />
          </div>

          {/* Start & End Times */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-foreground">
                <Clock className="size-3.5 text-primary" />
                Start Time
              </label>
              <Select
                value={String(startHour)}
                onValueChange={handleStartHourChange}
                disabled={isSubmitting}
              >
                <SelectTrigger className="h-11 w-full rounded-xl bg-background">
                  <SelectValue placeholder="Start time" />
                </SelectTrigger>
                <SelectContent>
                  {START_HOURS.map((hour) => (
                    <SelectItem key={hour} value={String(hour)}>
                      {formatHour(hour)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-foreground">
                <Clock className="size-3.5 text-primary" />
                End Time
              </label>
              <Select
                value={String(endHour)}
                onValueChange={handleEndHourChange}
                disabled={isSubmitting}
              >
                <SelectTrigger className="h-11 w-full rounded-xl bg-background">
                  <SelectValue placeholder="End time" />
                </SelectTrigger>
                <SelectContent>
                  {validEndHours.map((hour) => (
                    <SelectItem key={hour} value={String(hour)}>
                      {formatHour(hour)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Project Notes */}
          <div className="space-y-1.5">
            <label
              htmlFor="booking-notes"
              className="text-xs font-semibold uppercase tracking-wider text-foreground"
            >
              Project Notes{" "}
              <span className="font-normal text-muted-foreground">(Optional)</span>
            </label>
            <Textarea
              id="booking-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Share crew count, lighting load-in needs, or backdrop requests..."
              disabled={isSubmitting}
              className="rounded-xl bg-background"
            />
          </div>

          {/* Real-Time Cost Breakdown */}
          <div className="rounded-2xl border border-border bg-muted/45 p-4 space-y-2.5 text-sm">
            <div className="flex items-center justify-between text-muted-foreground">
              <span>
                {totalHours} {totalHours === 1 ? "hour" : "hours"} &times; $
                {studio.hourlyRate}/hr
              </span>
              <span className="font-medium text-foreground">
                ${sessionSubtotal.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Security Deposit (Refundable)</span>
              <span className="font-medium text-foreground">
                ${studio.securityDeposit.toLocaleString()}
              </span>
            </div>
            <Separator />
            <div className="flex items-center justify-between pt-0.5 font-heading text-base font-bold text-foreground">
              <span>Total Estimated Cost</span>
              <span className="text-primary">
                ${totalEstimatedCost.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 shrink-0 text-primary" />
            <span>
              Protected by automatic double-booking verification before submission.
            </span>
          </div>

          <DialogFooter className="-mx-6 -mb-6 mt-2 rounded-b-2xl border-t border-border bg-muted/35 px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isSubmitting}
              className="rounded-full"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="rounded-full bg-primary px-6 font-semibold text-primary-foreground hover:bg-[#C2410C]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Confirming Slot...</span>
                </>
              ) : (
                <span>Submit Booking Request</span>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
