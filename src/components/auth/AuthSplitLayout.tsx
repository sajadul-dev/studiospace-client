import React from "react";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";

interface AuthSplitLayoutProps {
  badge: string;
  heading: string;
  subheading: string;
  imageUrl: string;
  imageAlt: string;
  quote: string;
  quoteAuthor: string;
  quoteRole: string;
  children: React.ReactNode;
}

/**
 * Ensures redirect callback targets remain internal relative routes.
 */
export function sanitizeCallbackUrl(raw: string | null | undefined): string {
  if (!raw) {
    return "/";
  }
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return "/";
  }
  return trimmed;
}

/**
 * Editorial split-screen layout shared by Sign In and Registration views.
 */
export function AuthSplitLayout({
  badge,
  heading,
  subheading,
  imageUrl,
  imageAlt,
  quote,
  quoteAuthor,
  quoteRole,
  children,
}: AuthSplitLayoutProps) {
  return (
    <section className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:items-stretch lg:px-8 lg:py-14">
      {/* Left: Atmospheric Editorial Studio Panel */}
      <div className="relative hidden overflow-hidden rounded-3xl border border-border bg-[#0B0B0D] lg:col-span-6 lg:flex lg:flex-col lg:justify-between">
        <Image
          src={imageUrl}
          alt={imageAlt}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D] via-[#0B0B0D]/45 to-[#0B0B0D]/30" />

        <div className="relative z-10 flex items-center justify-between p-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-amber-300 backdrop-blur-md">
            <span className="size-2 rounded-full bg-primary" />
            {badge}
          </span>
          <span className="font-mono text-xs uppercase tracking-widest text-stone-300">
            StudioSpace Call Sheet
          </span>
        </div>

        <div className="relative z-10 space-y-5 p-8">
          <blockquote className="font-heading text-2xl font-medium leading-snug text-stone-100">
            &ldquo;{quote}&rdquo;
          </blockquote>
          <div className="flex items-center justify-between border-t border-white/15 pt-4 text-sm">
            <div>
              <p className="font-semibold text-white">{quoteAuthor}</p>
              <p className="text-stone-300">{quoteRole}</p>
            </div>
            <div className="text-right font-mono text-xs text-stone-300">
              <p>NC-20 Acoustic Rated</p>
              <p>Instant Conflict Guard</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Clean Form Card */}
      <div className="flex items-center justify-center lg:col-span-6">
        <Card className="w-full max-w-lg rounded-3xl border-border bg-card shadow-sm">
          <CardContent className="p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                StudioSpace Access
              </p>
              <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {heading}
              </h1>
              <p className="text-sm text-muted-foreground">{subheading}</p>
            </div>

            {children}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
