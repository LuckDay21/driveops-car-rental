import { differenceInCalendarDays, startOfDay } from "date-fns";

export const BOOKING_STATUSES = ["Pending", "Active", "Completed", "Cancelled"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const CAR_STATUSES = ["Available", "Rented", "Maintenance"] as const;
export type CarStatus = (typeof CAR_STATUSES)[number];

export const CAR_CATEGORIES = ["MPV", "SUV", "Sedan", "Hatchback", "Luxury"] as const;
export type CarCategory = (typeof CAR_CATEGORIES)[number];

export const TRANSMISSIONS = ["Automatic", "Manual"] as const;
export type Transmission = (typeof TRANSMISSIONS)[number];

export const FUEL_TYPES = ["Petrol", "Diesel", "Hybrid", "Electric"] as const;
export type FuelType = (typeof FUEL_TYPES)[number];

export function normalizeDate(date: Date | string): Date {
  const parsed = typeof date === "string" ? new Date(date) : date;
  return startOfDay(parsed);
}

export function calculateRentalDays(startDate: Date | string, endDate: Date | string): number {
  const start = normalizeDate(startDate);
  const end = normalizeDate(endDate);
  const diff = differenceInCalendarDays(end, start);
  return Math.max(1, diff);
}

export interface PriceBreakdown {
  days: number;
  dailyRate: number;
  rentalSubtotal: number;
  routeFee: number;
  totalAmount: number;
}

export function calculateBookingTotal(params: {
  dailyRate: number;
  basePrice: number;
  startDate: Date | string;
  endDate: Date | string;
}): PriceBreakdown {
  const days = calculateRentalDays(params.startDate, params.endDate);
  const rentalSubtotal = params.dailyRate * days;
  const routeFee = params.basePrice;
  const totalAmount = rentalSubtotal + routeFee;

  return {
    days,
    dailyRate: params.dailyRate,
    rentalSubtotal,
    routeFee,
    totalAmount,
  };
}

/**
 * Checks whether two date ranges overlap (inclusive on both ends).
 */
export function hasDateOverlap(
  startA: Date | string,
  endA: Date | string,
  startB: Date | string,
  endB: Date | string,
): boolean {
  const aStart = normalizeDate(startA).getTime();
  const aEnd = normalizeDate(endA).getTime();
  const bStart = normalizeDate(startB).getTime();
  const bEnd = normalizeDate(endB).getTime();

  return aStart <= bEnd && aEnd >= bStart;
}

export function generateBookingCode(): string {
  const year = new Date().getFullYear();
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `DRV-${year}-${suffix}`;
}

const ALLOWED_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  Pending: ["Active", "Cancelled"],
  Active: ["Completed", "Cancelled"],
  Completed: [],
  Cancelled: [],
};

export function isValidStatusTransition(current: string, next: BookingStatus): boolean {
  const allowed = ALLOWED_TRANSITIONS[current as BookingStatus];
  if (!allowed) return false;
  return allowed.includes(next);
}
