"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

interface GoogleSignInButtonProps {
  callbackPath?: string;
  readCallbackFromQuery?: boolean;
  disabled?: boolean;
}

/**
 * Initiates Better Auth Google OAuth sign-in and redirects back to `callbackPath`.
 */
export function GoogleSignInButton({
  callbackPath = "/",
  readCallbackFromQuery = false,
  disabled = false,
}: GoogleSignInButtonProps) {
  const [isRedirecting, setIsRedirecting] = useState(false);

  const handleGoogleAuth = async () => {
    setIsRedirecting(true);
    try {
      const origin = window.location.origin;
      let resolvedPath = callbackPath;
      if (readCallbackFromQuery) {
        const raw = new URLSearchParams(window.location.search).get("callbackUrl");
        if (raw && raw.startsWith("/") && !raw.startsWith("//")) {
          resolvedPath = raw;
        }
      }
      const target = `${origin}${resolvedPath.startsWith("/") ? resolvedPath : "/"}`;

      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: target,
      });

      if (error) {
        toast.error(error.message || "Google sign-in could not be started.");
        setIsRedirecting(false);
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not connect to Google authentication."
      );
      setIsRedirecting(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      disabled={disabled || isRedirecting}
      onClick={() => void handleGoogleAuth()}
      className="h-11 w-full rounded-full border-border bg-background font-medium hover:bg-muted/70"
    >
      {isRedirecting ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
          <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            fill="#4285F4"
          />
          <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
          />
          <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            fill="#FBBC05"
          />
          <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            fill="#EA4335"
          />
        </svg>
      )}
      <span>Continue with Google</span>
    </Button>
  );
}
