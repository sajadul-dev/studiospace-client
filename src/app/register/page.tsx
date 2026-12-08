"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Loader2,
  Lock,
  Mail,
  Upload,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { clearJwtCookie } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(80, "Name cannot exceed 80 characters."),
  email: z.string().trim().email("Please enter a valid email address."),
  photoUrl: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^https?:\/\/.+/.test(value),
      "Photo URL must be a valid http(s) URL."
    ),
});

interface PasswordRule {
  id: string;
  label: string;
  passed: boolean;
}

function evaluatePasswordRules(password: string): PasswordRule[] {
  return [
    {
      id: "uppercase",
      label: "At least one uppercase letter (A–Z)",
      passed: /[A-Z]/.test(password),
    },
    {
      id: "lowercase",
      label: "At least one lowercase letter (a–z)",
      passed: /[a-z]/.test(password),
    },
    {
      id: "length",
      label: "Minimum length of 6 characters",
      passed: password.length >= 6,
    },
  ];
}

export default function RegisterPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [inlineError, setInlineError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordRules = evaluatePasswordRules(password);
  const isPasswordValid = passwordRules.every((rule) => rule.passed);

  const handlePhotoUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file (JPG, PNG, or WebP).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image file must be 5 MB or smaller.");
      return;
    }

    const imgbbKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY?.trim();
    if (!imgbbKey) {
      toast.info(
        "ImgBB upload key is not configured. Paste any direct image URL instead."
      );
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch(
        `https://api.imgbb.com/1/upload?key=${encodeURIComponent(imgbbKey)}`,
        {
          method: "POST",
          body: formData,
        }
      );

      const json = (await res.json()) as {
        success?: boolean;
        data?: { display_url?: string; url?: string };
        error?: { message?: string };
      };

      const uploadedUrl = json.data?.display_url || json.data?.url;
      if (!res.ok || !json.success || !uploadedUrl) {
        throw new Error(
          json.error?.message || "ImgBB upload failed. Please paste a URL."
        );
      }

      setPhotoUrl(uploadedUrl);
      toast.success("Profile photo uploaded and linked.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not upload photo."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setInlineError(null);
    setPasswordError(null);

    const parsed = registerSchema.safeParse({ name, email, photoUrl });
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message || "Please check your inputs.";
      setInlineError(msg);
      toast.error(msg);
      return;
    }

    if (!isPasswordValid) {
      const failedLabels = passwordRules
        .filter((rule) => !rule.passed)
        .map((rule) => rule.label.toLowerCase())
        .join(", ");
      const msg = `Password does not meet security requirements: ${failedLabels}.`;
      setPasswordError(msg);
      setInlineError(msg);
      toast.error("Please satisfy all password requirements.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await authClient.signUp.email({
        name: parsed.data.name,
        email: parsed.data.email,
        password,
        image: parsed.data.photoUrl || undefined,
      });

      if (error) {
        const message =
          error.message || "Could not create account. Please try again.";
        setInlineError(message);
        toast.error(message);
        setIsSubmitting(false);
        return;
      }

      // Sign out any auto-created session so the user explicitly authenticates on /login.
      try {
        await authClient.signOut();
      } catch {
        // Ignore if session was already disabled
      }
      try {
        await clearJwtCookie();
      } catch {
        // Ignore if no JWT cookie was issued
      }

      toast.success("Account created! Please sign in to continue.");
      router.push("/login");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Registration failed. Please try again.";
      setInlineError(message);
      toast.error(message);
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      badge="Creator & Host Onboarding"
      heading="Create Your StudioSpace Account"
      subheading="Join directors, recording engineers, and studio hosts across 5 creative disciplines."
      imageUrl="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1400&q=80"
      imageAlt="Analog Vault Neve Mixing and Live Room"
      quote="Listing our Neve tracking suite brought in four album pre-production lockouts in the very first month—every booking verified upfront."
      quoteAuthor="Julian Mercer"
      quoteRole="Chief Engineer & Stage Owner"
    >
      <div className="space-y-5">
        <GoogleSignInButton
          callbackPath="/"
          disabled={isSubmitting || isUploading}
        />

        <div className="relative flex items-center gap-3">
          <Separator className="flex-1" />
          <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Or register with email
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
              htmlFor="register-name"
              className="text-xs font-semibold uppercase tracking-wider text-foreground"
            >
              Full Name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="register-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jordan Rivera"
                disabled={isSubmitting}
                className="h-11 rounded-xl bg-background pl-10"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-email"
              className="text-xs font-semibold uppercase tracking-wider text-foreground"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="register-email"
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
                htmlFor="register-photo"
                className="text-xs font-semibold uppercase tracking-wider text-foreground"
              >
                Photo URL <span className="font-normal text-muted-foreground">(Optional)</span>
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => void handlePhotoUpload(e)}
                className="hidden"
                aria-label="Upload profile photo"
              />
              <button
                type="button"
                disabled={isUploading || isSubmitting}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline disabled:opacity-50"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="size-3.5" />
                    Upload Photo
                  </>
                )}
              </button>
            </div>
            <div className="flex items-center gap-2.5">
              <Avatar className="size-10 shrink-0 border border-border">
                {photoUrl && <AvatarImage src={photoUrl} alt={name || "Preview"} />}
                <AvatarFallback className="bg-muted text-xs font-semibold text-muted-foreground">
                  {name.trim() ? name.trim().slice(0, 2).toUpperCase() : "SS"}
                </AvatarFallback>
              </Avatar>
              <div className="relative flex-1">
                <ImageIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="register-photo"
                  type="url"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  disabled={isSubmitting || isUploading}
                  className="h-11 rounded-xl bg-background pl-10"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="register-password"
              className="text-xs font-semibold uppercase tracking-wider text-foreground"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="register-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (passwordError) {
                    setPasswordError(null);
                  }
                }}
                placeholder="Create a strong password"
                disabled={isSubmitting}
                aria-invalid={Boolean(passwordError)}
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

            {/* Live Password Strength Checklist */}
            <ul
              aria-label="Password requirements"
              className="space-y-1.5 rounded-xl border border-border bg-muted/40 p-3 text-xs"
            >
              {passwordRules.map((rule) => (
                <li
                  key={rule.id}
                  className={cn(
                    "flex items-center gap-2 transition-colors",
                    rule.passed
                      ? "font-medium text-emerald-600 dark:text-emerald-400"
                      : "text-muted-foreground"
                  )}
                >
                  {rule.passed ? (
                    <CheckCircle2 className="size-3.5 shrink-0" />
                  ) : (
                    <Circle className="size-3.5 shrink-0" />
                  )}
                  <span>{rule.label}</span>
                </li>
              ))}
            </ul>
            {passwordError && (
              <p className="text-xs font-medium text-destructive">
                {passwordError}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isSubmitting || isUploading}
            className="h-11 w-full rounded-full bg-primary font-semibold text-primary-foreground hover:bg-[#C2410C]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Creating Account...</span>
              </>
            ) : (
              <span>Register</span>
            )}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Already have a StudioSpace pass?{" "}
          <Link
            href="/login"
            className="font-semibold text-primary hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthSplitLayout>
  );
}
