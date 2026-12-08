"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Loader2,
  Plus,
  ShieldCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { useAuth } from "@/components/providers";
import { ImageUploadField } from "@/components/studios/ImageUploadField";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createStudio, updateStudio } from "@/lib/api";
import {
  STUDIO_CATEGORIES,
  type Studio,
  type StudioCategory,
} from "@/types/studio";

const PRESET_AMENITIES = [
  "Cyclorama Wall",
  "Blackout Curtains",
  "Soundproofing",
  "Green Screen",
  "Lighting Rig",
  "Makeup Station",
  "High-Speed Wi-Fi",
  "Freight Elevator",
  "Free Parking",
  "Podcast Microphones",
] as const;

const studioFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Studio title must be at least 3 characters.")
    .max(120),
  category: z.enum(STUDIO_CATEGORIES),
  hourlyRate: z.coerce
    .number()
    .finite()
    .min(10, "Hourly rate must be at least $10.")
    .max(5000),
  securityDeposit: z.coerce
    .number()
    .finite()
    .min(0, "Security deposit cannot be negative.")
    .max(10000),
  maxCapacity: z.coerce
    .number()
    .int()
    .min(1, "Max capacity must be at least 1 person.")
    .max(200),
  location: z
    .string()
    .trim()
    .min(3, "Location / address is required.")
    .max(120),
  imageUrl: z
    .string()
    .trim()
    .url("Please upload or provide a valid main studio image URL."),
  overview: z
    .string()
    .trim()
    .min(20, "Detailed overview must be at least 20 characters.")
    .max(3000),
});

interface StudioFormProps {
  mode: "create" | "edit";
  initialStudio?: Studio;
}

export function StudioForm({ mode, initialStudio }: StudioFormProps) {
  const router = useRouter();
  const { user } = useAuth();

  const [title, setTitle] = useState(initialStudio?.title ?? "");
  const [category, setCategory] = useState<StudioCategory>(
    initialStudio?.category ?? "Photo Studio"
  );
  const [hourlyRate, setHourlyRate] = useState(
    initialStudio ? String(initialStudio.hourlyRate) : "120"
  );
  const [securityDeposit, setSecurityDeposit] = useState(
    initialStudio ? String(initialStudio.securityDeposit) : "150"
  );
  const [maxCapacity, setMaxCapacity] = useState(
    initialStudio ? String(initialStudio.maxCapacity) : "10"
  );
  const [location, setLocation] = useState(initialStudio?.location ?? "");
  const [imageUrl, setImageUrl] = useState(initialStudio?.imageUrl ?? "");
  const [galleryUrls, setGalleryUrls] = useState<string[]>(
    initialStudio?.gallery ?? []
  );
  const [galleryDraft, setGalleryDraft] = useState("");
  const [amenities, setAmenities] = useState<string[]>(
    initialStudio?.amenities ?? ["High-Speed Wi-Fi", "Lighting Rig"]
  );
  const [customAmenity, setCustomAmenity] = useState("");
  const [overview, setOverview] = useState(initialStudio?.overview ?? "");

  const [inlineError, setInlineError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hostName = initialStudio?.ownerName ?? user?.name ?? "";
  const hostEmail = initialStudio?.ownerEmail ?? user?.email ?? "";

  const toggleAmenity = (item: string) => {
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const handleAddCustomAmenity = () => {
    const trimmed = customAmenity.trim();
    if (!trimmed) {
      return;
    }
    if (!amenities.includes(trimmed)) {
      setAmenities((prev) => [...prev, trimmed]);
    }
    setCustomAmenity("");
  };

  const handleAddGalleryUrl = () => {
    const trimmed = galleryDraft.trim();
    if (!trimmed) {
      return;
    }
    if (!/^https?:\/\/.+/.test(trimmed)) {
      toast.error("Gallery image must be a valid http(s) URL.");
      return;
    }
    if (!galleryUrls.includes(trimmed)) {
      setGalleryUrls((prev) => [...prev, trimmed]);
    }
    setGalleryDraft("");
  };

  const handleRemoveGalleryUrl = (target: string) => {
    setGalleryUrls((prev) => prev.filter((url) => url !== target));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setInlineError(null);

    const parsed = studioFormSchema.safeParse({
      title,
      category,
      hourlyRate,
      securityDeposit,
      maxCapacity,
      location,
      imageUrl,
      overview,
    });

    if (!parsed.success) {
      const msg =
        parsed.error.issues[0]?.message || "Please check all studio fields.";
      setInlineError(msg);
      toast.error(msg);
      return;
    }

    if (amenities.length === 0) {
      const msg = "Select at least one studio amenity or gear feature.";
      setInlineError(msg);
      toast.error(msg);
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        ...parsed.data,
        gallery: galleryUrls.length > 0 ? galleryUrls : [parsed.data.imageUrl],
        amenities,
      };

      if (mode === "create") {
        await createStudio(payload);
        toast.success("Studio listing published to StudioSpace!");
      } else if (initialStudio) {
        await updateStudio(initialStudio._id, payload);
        toast.success("Studio listing updated.");
      }

      router.push("/my-listings");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not save studio.";
      setInlineError(message);
      toast.error(message);
      setIsSubmitting(false);
    }
  };

  const extraAmenities = amenities.filter(
    (item) => !(PRESET_AMENITIES as readonly string[]).includes(item)
  );

  return (
    <Card className="rounded-3xl border border-border bg-card p-6 ring-0 shadow-xs sm:p-8">
      <CardContent className="p-0">
        {inlineError && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{inlineError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-7" noValidate>
          {/* Title & Category */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
            <div className="space-y-1.5 md:col-span-7">
              <label
                htmlFor="studio-title"
                className="text-xs font-semibold uppercase tracking-wider text-foreground"
              >
                Studio Title
              </label>
              <Input
                id="studio-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Daylight Cyclorama Loft — SoHo"
                disabled={isSubmitting}
                className="h-11 rounded-xl bg-background"
              />
            </div>

            <div className="space-y-1.5 md:col-span-5">
              <label className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Studio Category
              </label>
              <Select
                value={category}
                onValueChange={(val) => {
                  if (val) {
                    setCategory(val as StudioCategory);
                  }
                }}
                disabled={isSubmitting}
              >
                <SelectTrigger className="h-11 w-full rounded-xl bg-background">
                  <SelectValue>{category}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {STUDIO_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Pricing, Capacity & Location */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label
                htmlFor="studio-rate"
                className="text-xs font-semibold uppercase tracking-wider text-foreground"
              >
                Hourly Rate (USD $)
              </label>
              <Input
                id="studio-rate"
                type="number"
                min={10}
                max={5000}
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                disabled={isSubmitting}
                className="h-11 rounded-xl bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="studio-deposit"
                className="text-xs font-semibold uppercase tracking-wider text-foreground"
              >
                Security Deposit (USD $)
              </label>
              <Input
                id="studio-deposit"
                type="number"
                min={0}
                max={10000}
                value={securityDeposit}
                onChange={(e) => setSecurityDeposit(e.target.value)}
                disabled={isSubmitting}
                className="h-11 rounded-xl bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="studio-capacity"
                className="text-xs font-semibold uppercase tracking-wider text-foreground"
              >
                Max Crew Capacity
              </label>
              <Input
                id="studio-capacity"
                type="number"
                min={1}
                max={200}
                value={maxCapacity}
                onChange={(e) => setMaxCapacity(e.target.value)}
                disabled={isSubmitting}
                className="h-11 rounded-xl bg-background"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="studio-location"
              className="text-xs font-semibold uppercase tracking-wider text-foreground"
            >
              Location / Neighborhood &amp; City
            </label>
            <Input
              id="studio-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Williamsburg, Brooklyn, NY"
              disabled={isSubmitting}
              className="h-11 rounded-xl bg-background"
            />
          </div>

          {/* Main Cover Image (ImgBB + URL Fallback) */}
          <ImageUploadField
            value={imageUrl}
            onChange={setImageUrl}
            disabled={isSubmitting}
          />

          {/* Optional Gallery URLs */}
          <div className="space-y-2.5">
            <label
              htmlFor="gallery-url-input"
              className="text-xs font-semibold uppercase tracking-wider text-foreground"
            >
              Optional Gallery Image URLs
            </label>
            <div className="flex gap-2">
              <Input
                id="gallery-url-input"
                type="url"
                value={galleryDraft}
                onChange={(e) => setGalleryDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddGalleryUrl();
                  }
                }}
                placeholder="https://images.unsplash.com/photo-... (optional extra angle)"
                disabled={isSubmitting}
                className="h-11 rounded-xl bg-background"
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddGalleryUrl}
                disabled={isSubmitting}
                className="h-11 shrink-0 rounded-xl px-4"
              >
                <Plus className="size-4" />
                <span>Add</span>
              </Button>
            </div>

            {galleryUrls.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {galleryUrls.map((url, idx) => (
                  <Badge
                    key={`${url}-${idx}`}
                    variant="secondary"
                    className="flex items-center gap-1.5 rounded-full border border-border bg-background py-1 pr-2 pl-3 text-xs"
                  >
                    <span className="max-w-[220px] truncate">{url}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveGalleryUrl(url)}
                      aria-label={`Remove gallery image ${idx + 1}`}
                      className="rounded-full p-0.5 text-muted-foreground hover:text-destructive"
                    >
                      <X className="size-3.5" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Interactive Amenities Checkboxes + Custom Tag Adder */}
          <div className="space-y-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Amenities &amp; Production Equipment
            </label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {PRESET_AMENITIES.map((item) => {
                const checked = amenities.includes(item);
                return (
                  <label
                    key={item}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm transition-colors hover:border-primary/40"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() => toggleAmenity(item)}
                      disabled={isSubmitting}
                    />
                    <span className="font-medium text-foreground">{item}</span>
                  </label>
                );
              })}
            </div>

            {extraAmenities.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {extraAmenities.map((item) => (
                  <Badge
                    key={item}
                    className="flex items-center gap-1.5 rounded-full bg-accent py-1 pr-2 pl-3 text-xs font-medium text-accent-foreground"
                  >
                    <span>{item}</span>
                    <button
                      type="button"
                      onClick={() => toggleAmenity(item)}
                      aria-label={`Remove ${item}`}
                      className="rounded-full p-0.5 hover:text-destructive"
                    >
                      <X className="size-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <Input
                value={customAmenity}
                onChange={(e) => setCustomAmenity(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCustomAmenity();
                  }
                }}
                placeholder="Add custom gear (e.g. Profoto Pro-11, Neve 32ch Console)..."
                disabled={isSubmitting}
                className="h-10 rounded-xl bg-background"
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddCustomAmenity}
                disabled={isSubmitting}
                className="h-10 shrink-0 rounded-xl px-4"
              >
                Add Gear
              </Button>
            </div>
          </div>

          {/* Detailed Overview */}
          <div className="space-y-1.5">
            <label
              htmlFor="studio-overview"
              className="text-xs font-semibold uppercase tracking-wider text-foreground"
            >
              Detailed Overview
            </label>
            <Textarea
              id="studio-overview"
              rows={5}
              value={overview}
              onChange={(e) => setOverview(e.target.value)}
              placeholder="Describe ceiling height, natural daylight orientation, acoustic treatment, load-in access, and included modifiers..."
              disabled={isSubmitting}
              className="rounded-xl bg-background"
            />
          </div>

          {/* Read-Only Host Info */}
          <div className="rounded-2xl border border-border bg-muted/40 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
              <ShieldCheck className="size-4" />
              <span>Verified Host Identity (Read-Only)</span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">
                  Host Name
                </label>
                <Input
                  value={hostName}
                  readOnly
                  disabled
                  className="h-10 rounded-xl bg-background/60 opacity-85"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">
                  Host Email
                </label>
                <Input
                  value={hostEmail}
                  readOnly
                  disabled
                  className="h-10 rounded-xl bg-background/60 opacity-85"
                />
              </div>
            </div>
          </div>

          {/* Submit Row */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isSubmitting}
              className="h-11 rounded-full px-6"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-11 rounded-full bg-primary px-7 font-semibold text-primary-foreground hover:bg-[#C2410C]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>
                    {mode === "create"
                      ? "Publishing Studio..."
                      : "Saving Changes..."}
                  </span>
                </>
              ) : (
                <span>
                  {mode === "create" ? "Publish Studio Listing" : "Save Updates"}
                </span>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
