"use client";

import React, { useRef, useState } from "react";
import { Image as ImageIcon, Loader2, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { uploadToImgBB } from "@/lib/imgbb";
import { cn } from "@/lib/utils";

interface ImageUploadFieldProps {
  value: string;
  onChange: (url: string) => void;
  disabled?: boolean;
  label?: string;
}

export function ImageUploadField({
  value,
  onChange,
  disabled = false,
  label = "Main Studio Cover Photo",
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file || disabled) {
      return;
    }

    setIsUploading(true);
    try {
      const displayUrl = await uploadToImgBB(file);
      onChange(displayUrl);
      toast.success("Studio photo uploaded via ImgBB.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Upload failed. You can paste a direct image URL below."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    void handleFile(file);
  };

  const isPreviewable = /^https?:\/\/.+/.test(value.trim());

  return (
    <div className="space-y-3">
      <label className="text-xs font-semibold uppercase tracking-wider text-foreground">
        {label}
      </label>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        disabled={disabled || isUploading}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          void handleFile(file);
        }}
      />

      {/* Drag & Drop / Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled && !isUploading) {
            setIsDragging(true);
          }
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-5 text-center transition-colors",
          isDragging
            ? "border-primary bg-accent/60"
            : "border-border bg-background hover:border-primary/50"
        )}
      >
        {isUploading ? (
          <div className="flex flex-col items-center gap-2 py-4">
            <Loader2 className="size-7 animate-spin text-primary" />
            <p className="text-sm font-medium text-foreground">
              Uploading studio photo to ImgBB...
            </p>
          </div>
        ) : (
          <>
            <div className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <UploadCloud className="size-5" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">
                Drag and drop a studio photo here, or browse from disk
              </p>
              <p className="text-xs text-muted-foreground">
                PNG, JPG, or WebP up to 5 MB &bull; Or paste a direct URL below
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              onClick={() => inputRef.current?.click()}
              className="rounded-full px-4"
            >
              Choose Image File
            </Button>
          </>
        )}
      </div>

      {/* Direct URL Paste Fallback */}
      <div className="relative">
        <ImageIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://images.unsplash.com/photo-..."
          disabled={disabled || isUploading}
          aria-label="Main image URL"
          className="h-11 rounded-xl bg-background pr-10 pl-10"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear image URL"
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {/* Live Preview */}
      {isPreviewable && (
        <div className="relative aspect-[16/10] w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Studio cover preview"
            className="h-full w-full object-cover"
          />
        </div>
      )}
    </div>
  );
}
