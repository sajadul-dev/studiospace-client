"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { StudioLogo } from "@/components/layout/StudioLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { STUDIO_CATEGORIES } from "@/types/studio";

const emailSchema = z.string().trim().email("Please enter a valid email address.");

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Explore Studios", href: "/studios" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "About Us", href: "/#about-us" },
  { label: "Host Dashboard", href: "/dashboard" },
] as const;

export function Footer() {
  const [email, setEmail] = useState("");
  const currentYear = 2026;

  const handleSubscribe = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Invalid email address.");
      return;
    }

    toast.success(
      `Subscribed ${parsed.data} to StudioSpace Call Sheet dispatches.`
    );
    setEmail("");
  };

  return (
    <footer className="border-t border-border bg-card/60">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Mission */}
          <div className="lg:col-span-4 space-y-4">
            <StudioLogo />
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Curated daylight lofts, NC-20 acoustic sound stages, broadcast
              podcast rooms, and analog mixing suites—verified for working
              photographers, directors, engineers, and artists.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="StudioSpace on X"
                className="flex size-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground"
              >
                {/* New X Logo SVG */}
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="size-4"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="StudioSpace on Instagram"
                className="flex size-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-4"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="StudioSpace on YouTube"
                className="flex size-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="size-4"
                  aria-hidden="true"
                >
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              {QUICK_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular Studio Categories */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
              Studio Categories
            </h3>
            <ul className="space-y-2.5 text-sm">
              {STUDIO_CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    href={`/studios?category=${encodeURIComponent(category)}`}
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
              The Call Sheet
            </h3>
            <p className="text-sm text-muted-foreground">
              Receive weekly dispatches on newly opened stages, acoustic rooms,
              and off-peak studio rates.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2 pt-1">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="producer@studio.co"
                aria-label="Newsletter email address"
                className="h-10 rounded-full bg-background px-4"
              />
              <Button
                type="submit"
                size="icon"
                aria-label="Subscribe to newsletter"
                className="size-10 shrink-0 rounded-full bg-primary text-primary-foreground hover:bg-[#C2410C]"
              >
                <ArrowRight className="size-4" />
              </Button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>© {currentYear} StudioSpace Inc. All studio spaces independently verified.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/studios" className="hover:text-foreground">
              Booking Guidelines
            </Link>
            <Link href="/#how-it-works" className="hover:text-foreground">
              Studio Insurance & Terms
            </Link>
            <Link href="/#about-us" className="hover:text-foreground">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
