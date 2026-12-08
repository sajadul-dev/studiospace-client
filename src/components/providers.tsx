"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ThemeProvider } from "next-themes";
import { Toaster, toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import {
  clearJwtCookie,
  getWishlist,
  issueJwtCookie,
  toggleWishlistApi,
} from "@/lib/api";
import type { AuthUser } from "@/types/studio";

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  wishlistIds: string[];
  refreshSession: () => Promise<void>;
  syncJwtCookie: () => Promise<boolean>;
  toggleWishlist: (studioId: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: session, isPending, refetch } = authClient.useSession();
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [syncedUserId, setSyncedUserId] = useState<string | null>(null);
  const syncingRef = useRef<string | null>(null);

  const sessionUser: AuthUser | null = useMemo(() => {
    const u = session?.user;
    if (!u) {
      return null;
    }
    return {
      userId: u.id,
      email: u.email,
      name: u.name,
      image: u.image ?? null,
    };
  }, [session?.user]);

  const activeUserId = sessionUser?.userId ?? null;

  const loadWishlist = useCallback(async () => {
    try {
      const data = await getWishlist();
      setWishlistIds(data.studioIds ?? []);
    } catch {
      setWishlistIds([]);
    }
  }, []);

  const syncJwtCookie = useCallback(async (): Promise<boolean> => {
    try {
      await issueJwtCookie();
      await loadWishlist();
      return true;
    } catch {
      return false;
    }
  }, [loadWishlist]);

  useEffect(() => {
    if (!activeUserId) {
      syncingRef.current = null;
      return;
    }

    if (syncingRef.current === activeUserId) {
      return;
    }

    let cancelled = false;
    syncingRef.current = activeUserId;

    void (async () => {
      try {
        await issueJwtCookie();
        if (!cancelled) {
          await loadWishlist();
          setSyncedUserId(activeUserId);
        }
      } catch {
        if (!cancelled) {
          syncingRef.current = null;
          setSyncedUserId(activeUserId);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeUserId, loadWishlist]);

  const refreshSession = useCallback(async () => {
    await refetch();
    await syncJwtCookie();
  }, [refetch, syncJwtCookie]);

  const effectiveWishlistIds = useMemo(
    () => (activeUserId ? wishlistIds : []),
    [activeUserId, wishlistIds]
  );

  const toggleWishlist = useCallback(
    async (studioId: string): Promise<boolean> => {
      if (!sessionUser) {
        toast.error("Please sign in to save studios to your wishlist.");
        return false;
      }

      const wasSaved = effectiveWishlistIds.includes(studioId);
      setWishlistIds((prev) =>
        wasSaved ? prev.filter((id) => id !== studioId) : [...prev, studioId]
      );

      try {
        const res = await toggleWishlistApi(studioId);
        toast.success(
          res.saved
            ? "Studio saved to your collection."
            : "Removed from saved studios."
        );
        return res.saved;
      } catch (error) {
        setWishlistIds((prev) =>
          wasSaved ? [...prev, studioId] : prev.filter((id) => id !== studioId)
        );
        toast.error(
          error instanceof Error
            ? error.message
            : "Could not update saved studios."
        );
        return wasSaved;
      }
    },
    [sessionUser, effectiveWishlistIds]
  );

  const logout = useCallback(async () => {
    try {
      await authClient.signOut();
    } finally {
      try {
        await clearJwtCookie();
      } catch {
        // Ignore clear errors if backend is unreachable
      }
      syncingRef.current = null;
      setSyncedUserId(null);
      setWishlistIds([]);
      toast.success("Signed out of StudioSpace.");
    }
  }, []);

  const isSyncing = Boolean(activeUserId && syncedUserId !== activeUserId);

  return (
    <AuthContext.Provider
      value={{
        user: sessionUser,
        isLoading: isPending || isSyncing,
        wishlistIds: effectiveWishlistIds,
        refreshSession,
        syncJwtCookie,
        toggleWishlist,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within Providers.");
  }
  return ctx;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <AuthProvider>
        {children}
        <Toaster richColors position="top-right" />
      </AuthProvider>
    </ThemeProvider>
  );
}
