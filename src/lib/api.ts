import type {
  AuthUser,
  Booking,
  BookingStatus,
  Studio,
  StudioCategory,
  StudioReview,
} from "@/types/studio";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
}

/**
 * Typed fetch wrapper for StudioSpace API calls proxied via Next.js `/api/*` rewrites.
 * Always includes HTTPOnly cookies via `credentials: "include"`.
 */
export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { body, headers, ...rest } = options;

  const response = await fetch(path, {
    ...rest,
    credentials: "include",
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data: Record<string, unknown> | null = null;
  try {
    data = (await response.json()) as Record<string, unknown>;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      (data && typeof data.message === "string" && data.message) ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status);
  }

  return (data ?? {}) as T;
}

/**
 * Exchanges the active Better Auth session for an HTTPOnly `studiospace_token` JWT cookie.
 */
export async function issueJwtCookie(): Promise<{
  success: boolean;
  user: AuthUser;
}> {
  return apiFetch("/api/jwt/issue", { method: "POST" });
}

/**
 * Clears the HTTPOnly `studiospace_token` JWT cookie on logout.
 */
export async function clearJwtCookie(): Promise<{ success: boolean }> {
  return apiFetch("/api/jwt/clear", { method: "POST" });
}

export async function getFeaturedStudios(): Promise<{ studios: Studio[] }> {
  return apiFetch("/api/studios/featured");
}

export interface StudioQueryParams {
  category?: string;
  search?: string;
  sort?: "price_asc" | "price_desc" | "rating" | "newest";
}

export async function getStudios(
  params: StudioQueryParams = {}
): Promise<{ studios: Studio[]; count: number }> {
  const searchParams = new URLSearchParams();
  if (params.category && params.category !== "All") {
    searchParams.set("category", params.category);
  }
  if (params.search?.trim()) {
    searchParams.set("search", params.search.trim());
  }
  if (params.sort) {
    searchParams.set("sort", params.sort);
  }
  const qs = searchParams.toString();
  return apiFetch(`/api/studios${qs ? `?${qs}` : ""}`);
}

export async function getStudioById(
  id: string
): Promise<{ studio: Studio; reviews: StudioReview[] }> {
  return apiFetch(`/api/studios/${encodeURIComponent(id)}`);
}

export async function getMyListings(): Promise<{ studios: Studio[] }> {
  return apiFetch("/api/studios/my-listings");
}

export interface CreateStudioPayload {
  title: string;
  category: StudioCategory;
  hourlyRate: number;
  securityDeposit: number;
  maxCapacity: number;
  location: string;
  imageUrl: string;
  gallery?: string[];
  amenities: string[];
  overview: string;
}

export async function createStudio(
  payload: CreateStudioPayload
): Promise<{ studio: Studio }> {
  return apiFetch("/api/studios", { method: "POST", body: payload });
}

export async function updateStudio(
  id: string,
  payload: Partial<CreateStudioPayload>
): Promise<{ studio: Studio }> {
  return apiFetch(`/api/studios/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: payload,
  });
}

export async function deleteStudio(id: string): Promise<{ success: boolean }> {
  return apiFetch(`/api/studios/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export interface CreateBookingPayload {
  studioId: string;
  date: string;
  startTime: string;
  endTime: string;
  notes?: string;
}

export async function createBooking(
  payload: CreateBookingPayload
): Promise<{ booking: Booking }> {
  return apiFetch("/api/bookings", { method: "POST", body: payload });
}

export async function getMyBookings(): Promise<{ bookings: Booking[] }> {
  return apiFetch("/api/bookings/my-bookings");
}

export async function getHostRequests(): Promise<{ bookings: Booking[] }> {
  return apiFetch("/api/bookings/host-requests");
}

export async function updateBookingStatus(
  id: string,
  status: Exclude<BookingStatus, "Pending">
): Promise<{ booking: Booking }> {
  return apiFetch(`/api/bookings/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: { status },
  });
}

export async function createReview(payload: {
  studioId: string;
  rating: number;
  comment: string;
}): Promise<{
  review: StudioReview;
  studioRating: number;
  reviewCount: number;
}> {
  return apiFetch("/api/reviews", { method: "POST", body: payload });
}

export async function getWishlist(): Promise<{
  studioIds: string[];
  studios: Studio[];
}> {
  return apiFetch("/api/wishlist");
}

export async function toggleWishlistApi(
  studioId: string
): Promise<{ saved: boolean }> {
  return apiFetch("/api/wishlist/toggle", {
    method: "POST",
    body: { studioId },
  });
}
