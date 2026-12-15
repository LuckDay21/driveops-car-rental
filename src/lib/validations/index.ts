import { z } from "zod";
import {
  BOOKING_STATUSES,
  CAR_CATEGORIES,
  CAR_STATUSES,
  FUEL_TYPES,
  TRANSMISSIONS,
} from "@/lib/domain/booking";

export type FieldErrors = Record<string, string[] | undefined>;

export type ActionResult<T = void> =
  | (T extends void ? { success: true } : { success: true; data: T })
  | { success: false; error: string; fieldErrors?: FieldErrors };

export const brandSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Brand name must be at least 2 characters")
    .max(50, "Brand name must be at most 50 characters"),
});

export const carSchema = z.object({
  brandId: z.string().min(1, "Please select a brand"),
  model: z.string().trim().min(1, "Car model is required").max(80, "Model name is too long"),
  year: z.coerce
    .number()
    .int("Year must be a whole number")
    .min(1995, "Year must be 1995 or later")
    .max(new Date().getFullYear() + 1, "Year cannot be in the distant future"),
  category: z.enum(CAR_CATEGORIES),
  transmission: z.enum(TRANSMISSIONS),
  fuelType: z.enum(FUEL_TYPES),
  seats: z.coerce
    .number()
    .int("Seats must be a whole number")
    .min(2, "Minimum 2 seats")
    .max(24, "Maximum 24 seats"),
  registrationNumber: z
    .string()
    .trim()
    .min(3, "License plate must be at least 3 characters")
    .max(20, "License plate is too long")
    .transform((v) => v.toUpperCase()),
  dailyRate: z.coerce.number().positive("Daily rate must be greater than 0"),
  status: z.enum(CAR_STATUSES).default("Available"),
  description: z
    .string()
    .trim()
    .max(500, "Description must be at most 500 characters")
    .optional()
    .or(z.literal("")),
  imageUrl: z
    .string()
    .trim()
    .refine(
      (val) => {
        if (!val) return true;
        if (val.startsWith("/")) return true;
        try {
          const url = new URL(val);
          return url.protocol === "http:" || url.protocol === "https:";
        } catch {
          return false;
        }
      },
      { message: "Image URL must be a valid http(s) URL or local path" },
    )
    .optional()
    .or(z.literal("")),
});

export const routeSchema = z.object({
  origin: z.string().trim().min(2, "Origin is required").max(80),
  destination: z.string().trim().min(2, "Destination is required").max(80),
  basePrice: z.coerce.number().min(0, "Base price cannot be negative"),
});

export const customerSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters").max(100),
  phone: z
    .string()
    .trim()
    .min(8, "Phone number must be at least 8 digits")
    .max(20, "Phone number is too long")
    .regex(/^[0-9+\-\s()]+$/, "Phone number contains invalid characters"),
  address: z.string().trim().min(5, "Address must be at least 5 characters").max(250),
  identityNumber: z
    .string()
    .trim()
    .min(6, "Identity number (KTP/SIM) must be at least 6 characters")
    .max(30, "Identity number is too long"),
});

export const paymentTypeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Payment method name must be at least 2 characters")
    .max(50, "Payment method name is too long"),
});

const dateRangeRefinement = (data: { startDate: string; endDate: string }) => {
  const start = new Date(data.startDate);
  const end = new Date(data.endDate);
  return !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end >= start;
};

export const adminBookingSchema = z
  .object({
    customerId: z.string().min(1, "Please select a customer"),
    carId: z.string().min(1, "Please select a car"),
    routeId: z.string().min(1, "Please select a route"),
    paymentTypeId: z.string().min(1, "Please select a payment method"),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    notes: z.string().trim().max(300).optional().or(z.literal("")),
  })
  .refine(dateRangeRefinement, {
    message: "End date must be on or after the start date",
    path: ["endDate"],
  });

export const storefrontBookingSchema = z
  .object({
    carId: z.string().min(1, "Car is required"),
    routeId: z.string().min(1, "Please select a route"),
    paymentTypeId: z.string().min(1, "Please select a payment method"),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    customerName: z.string().trim().min(2, "Full name must be at least 2 characters").max(100),
    customerPhone: z
      .string()
      .trim()
      .min(8, "Phone number must be at least 8 digits")
      .max(20)
      .regex(/^[0-9+\-\s()]+$/, "Invalid phone number"),
    customerIdentityNumber: z
      .string()
      .trim()
      .min(6, "KTP / ID number must be at least 6 characters")
      .max(30),
    customerAddress: z.string().trim().min(5, "Address must be at least 5 characters").max(250),
    notes: z.string().trim().max(300).optional().or(z.literal("")),
  })
  .refine(dateRangeRefinement, {
    message: "End date must be on or after the start date",
    path: ["endDate"],
  });

export const bookingStatusSchema = z.enum(BOOKING_STATUSES);

export type BrandInput = z.infer<typeof brandSchema>;
export type CarInput = z.infer<typeof carSchema>;
export type RouteInput = z.infer<typeof routeSchema>;
export type CustomerInput = z.infer<typeof customerSchema>;
export type PaymentTypeInput = z.infer<typeof paymentTypeSchema>;
export type AdminBookingInput = z.infer<typeof adminBookingSchema>;
export type StorefrontBookingInput = z.infer<typeof storefrontBookingSchema>;

export function formatActionError(error: unknown, fallback = "Something went wrong"): string {
  if (error && typeof error === "object" && "code" in error) {
    const prismaError = error as { code?: string; meta?: { target?: string[] } };
    if (prismaError.code === "P2002") {
      const target = prismaError.meta?.target?.join(", ") || "record";
      return `A record with this ${target} already exists.`;
    }
    if (prismaError.code === "P2003") {
      return "This item is referenced by existing records and cannot be deleted.";
    }
    if (prismaError.code === "P2025") {
      return "The requested record could not be found.";
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
