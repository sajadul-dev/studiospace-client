"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Bookmark,
  Building2,
  CalendarCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PlusCircle,
  Sun,
  X,
} from "lucide-react";
import { useAuth } from "@/components/providers";
import { StudioLogo } from "@/components/layout/StudioLogo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Home", href: "/", matchExact: true },
  { label: "Explore Studios", href: "/studios", matchPrefix: "/studios" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "About Us", href: "/#about-us" },
] as const;

const USER_MENU_LINKS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Add New Studio", href: "/add-studio", icon: PlusCircle },
  { label: "My Studio Listings", href: "/my-listings", icon: Building2 },
  { label: "My Bookings", href: "/my-bookings", icon: CalendarCheck },
  { label: "Saved Studios", href: "/wishlist", icon: Bookmark },
] as const;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

function emptySubscribe() {
  return () => {};
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const { user, isLoading, wishlistIds, logout } = useAuth();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const mobileOpen = openedPath === pathname;

  const isLinkActive = (item: (typeof NAV_LINKS)[number]): boolean => {
    if ("matchExact" in item && item.matchExact) {
      return pathname === item.href;
    }
    if ("matchPrefix" in item && item.matchPrefix) {
      return pathname.startsWith(item.matchPrefix);
    }
    return false;
  };

  const handleThemeToggle = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const handleLogout = async () => {
    setOpenedPath(null);
    await logout();
    router.push("/");
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <StudioLogo />

          {/* Desktop Center Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_LINKS.map((item) => {
              const active = isLinkActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                  )}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3.5 -bottom-[13px] h-0.5 rounded-full bg-primary"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            {/* Theme Toggle (Challenge 3) */}
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleThemeToggle}
              aria-label="Toggle color theme"
              className="rounded-full border-border bg-card/80 transition-transform hover:border-primary/50"
            >
              {mounted ? (
                resolvedTheme === "dark" ? (
                  <Sun className="size-4 text-amber-400 transition-transform duration-200 rotate-0" />
                ) : (
                  <Moon className="size-4 text-foreground transition-transform duration-200 rotate-0" />
                )
              ) : (
                <span className="size-4" />
              )}
            </Button>

            {/* Desktop Auth Controls */}
            <div className="hidden items-center gap-2 md:flex">
              {isLoading ? (
                <div className="h-9 w-24 animate-pulse rounded-full bg-muted" />
              ) : user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    aria-label={`Account menu for ${user.name}`}
                    title={`${user.name} (${user.email})`}
                    className="group inline-flex items-center gap-2 rounded-full border border-border bg-card p-1 pr-3 text-left transition-colors hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <Avatar className="size-7 border border-border">
                      {user.image && (
                        <AvatarImage src={user.image} alt={user.name} />
                      )}
                      <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
                        {getInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="max-w-[120px] truncate text-sm font-medium text-foreground">
                      {user.name}
                    </span>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end" sideOffset={8} className="w-60 p-1.5">
                    <DropdownMenuGroup>
                      <DropdownMenuLabel className="px-2.5 py-2">
                        <p className="truncate font-heading text-sm font-semibold text-foreground">
                          {user.name}
                        </p>
                        <p className="truncate text-xs font-normal text-muted-foreground">
                          {user.email}
                        </p>
                      </DropdownMenuLabel>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    {USER_MENU_LINKS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <DropdownMenuItem
                          key={item.href}
                          render={<Link href={item.href} />}
                          className="cursor-pointer rounded-md px-2.5 py-2"
                        >
                          <Icon className="size-4 text-muted-foreground" />
                          <span>{item.label}</span>
                          {item.href === "/wishlist" && wishlistIds.length > 0 && (
                            <span className="ml-auto rounded-full bg-accent px-1.5 py-0.5 text-[11px] font-semibold text-accent-foreground">
                              {wishlistIds.length}
                            </span>
                          )}
                        </DropdownMenuItem>
                      );
                    })}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => void handleLogout()}
                      className="cursor-pointer rounded-md px-2.5 py-2"
                    >
                      <LogOut className="size-4" />
                      <span>Logout</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    render={<Link href="/login" />}
                    className="rounded-full px-4 font-medium"
                  >
                    Login
                  </Button>
                  <Button
                    render={<Link href="/register" />}
                    className="rounded-full bg-primary px-4 font-medium text-primary-foreground hover:bg-[#C2410C]"
                  >
                    Register
                  </Button>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setOpenedPath(pathname)}
              aria-label="Open navigation menu"
              className="rounded-full md:hidden"
            >
              <Menu className="size-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Out Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setOpenedPath(null)}
          />
          <aside className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col border-l border-border bg-background p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <StudioLogo />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setOpenedPath(null)}
                aria-label="Close navigation menu"
                className="rounded-full"
              >
                <X className="size-4" />
              </Button>
            </div>

            <nav className="mt-5 flex flex-col gap-1">
              {NAV_LINKS.map((item) => {
                const active = isLinkActive(item);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpenedPath(null)}
                    className={cn(
                      "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-accent text-accent-foreground"
                        : "text-foreground/85 hover:bg-muted"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-6 border-t border-border pt-5">
              {user ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
                    <Avatar className="size-9 border border-border">
                      {user.image && (
                        <AvatarImage src={user.image} alt={user.name} />
                      )}
                      <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
                        {getInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate font-heading text-sm font-semibold">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    {USER_MENU_LINKS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setOpenedPath(null)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground/85 hover:bg-muted"
                        >
                          <Icon className="size-4 text-muted-foreground" />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>

                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => void handleLogout()}
                    className="mt-2 w-full justify-start gap-2 rounded-lg"
                  >
                    <LogOut className="size-4" />
                    Logout
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  <Button
                    variant="outline"
                    render={<Link href="/login" />}
                    onClick={() => setOpenedPath(null)}
                    className="w-full rounded-full"
                  >
                    Login
                  </Button>
                  <Button
                    render={<Link href="/register" />}
                    onClick={() => setOpenedPath(null)}
                    className="w-full rounded-full bg-primary text-primary-foreground hover:bg-[#C2410C]"
                  >
                    Register
                  </Button>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
