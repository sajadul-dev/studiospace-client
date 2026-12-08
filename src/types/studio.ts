export const STUDIO_CATEGORIES = [
  "Photo Studio",
  "Sound Stage",
  "Podcast Room",
  "Music Suite",
  "Art Workshop",
] as const;

export type StudioCategory = (typeof STUDIO_CATEGORIES)[number];

export type BookingStatus = "Pending" | "Confirmed" | "Completed" | "Cancelled";

export interface AuthUser {
  userId: string;
  email: string;
  name: string;
  image: string | null;
}

export interface Studio {
  _id: string;
  title: string;
  category: StudioCategory;
  hourlyRate: number;
  securityDeposit: number;
  maxCapacity: number;
  location: string;
  imageUrl: string;
  gallery: string[];
  amenities: string[];
  overview: string;
  rating: number;
  reviewCount: number;
  ownerName: string;
  ownerEmail: string;
  ownerImage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StudioReview {
  _id: string;
  studioId: string;
  userEmail: string;
  userName: string;
  userImage: string | null;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Booking {
  _id: string;
  studioId: string;
  studioTitle: string;
  studioImage: string;
  studioCategory: string;
  studioLocation: string;
  hostEmail: string;
  hostName: string;
  userEmail: string;
  userName: string;
  date: string;
  startTime: string;
  endTime: string;
  startHour: number;
  endHour: number;
  totalHours: number;
  hourlyRate: number;
  securityDeposit: number;
  totalAmount: number;
  notes: string;
  status: BookingStatus;
  invoiceNumber: string;
  createdAt: string;
  updatedAt: string;
}
