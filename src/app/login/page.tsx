"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import {
  AuthSplitLayout,
  sanitizeCallbackUrl,
} from "@/components/auth/AuthSplitLayout";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { useAuth } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { authClient } from "@/lib/auth-client";

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export default function LoginPage() {
  const router = useRouter();
  const { refreshSession } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resolveCallbackUrl = (): string => {
    if (typeof window === "undefined") {
      return "/";
    }
    const raw = new URLSearchParams(window.location.search).get("callbackUrl");
    return sanitizeCallbackUrl(raw);
  };

  const handleForgotPassword = () => {
    toast.info(
      "Password reset emails are disabled in demo mode. Please sign in with your existing credentials or Google."
    );
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setInlineError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message || "Invalid credentials.";
      setInlineError(msg);
      toast.error(msg);
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await authClient.signIn.email({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (error) {
        const message =
          error.message || "Invalid email or password. Please try again.";
        setInlineError(message);
        toast.error(message);
        setIsSubmitting(false);
        return;
      }

      await refreshSession();
      toast.success("Welcome back to StudioSpace.");
      router.push(resolveCallbackUrl());
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to sign in right now. Please try again.";
      setInlineError(message);
      toast.error(message);
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      badge="Stage Access"
      heading="Sign In to StudioSpace"
      subheading="Access your booked production stages, saved daylight lofts, and host call sheets."
      imageUrl="https://images.unsplash.com/photo-1554941829-202a0b2403b8?auto=format&fit=crop&w=1400&q=80"
      imageAlt="Aperture Daylight Cyclorama Loft interior"
      quote="We locked a 24-foot cyc loft in SoHo and an NC-20 stage in Burbank on the same afternoon without a single scheduling conflict."
      quoteAuthor="Elena Vance"
      quoteRole="Commercial Producer & Loft Host"
    >
      <div className="space-y-5">
        <GoogleSignInButton readCallbackFromQuery disabled={isSubmitting} />

        <div className="relative flex items-center gap-3">
          <Separator className="flex-1" />
          <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Or sign in with email
          </span>
          <Separator className="flex-1" />
        </div>

        {inlineError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{inlineError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label
              htmlFor="login-email"
              className="text-xs font-semibold uppercase tracking-wider text-foreground"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="producer@studio.co"
                disabled={isSubmitting}
                className="h-11 rounded-xl bg-background pl-10"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="login-password"
                className="text-xs font-semibold uppercase tracking-wider text-foreground"
              >
                Password
              </label>
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-xs font-medium text-primary hover:underline"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                disabled={isSubmitting}
                className="h-11 rounded-xl bg-background pr-11 pl-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-11 w-full rounded-full bg-primary font-semibold text-primary-foreground hover:bg-[#C2410C]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <span>Login</span>
            )}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          New to StudioSpace?{" "}
          <Link
            href="/register"
            className="font-semibold text-primary hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </AuthSplitLayout>
  );
}
