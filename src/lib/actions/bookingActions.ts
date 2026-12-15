"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  ActionResult,
  AdminBookingInput,
  adminBookingSchema,
  bookingStatusSchema,
  FieldErrors,
  formatActionError,
  StorefrontBookingInput,
  storefrontBookingSchema,
} from "@/lib/validations";
import {
  BookingStatus,
  calculateBookingTotal,
  generateBookingCode,
  isValidStatusTransition,
  normalizeDate,
} from "@/lib/domain/booking";
import { formatDate } from "@/lib/format";
import { subMonths, startOfMonth, endOfMonth, format } from "date-fns";

function extractFieldErrors(issues: { path: PropertyKey[]; message: string }[]): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "root");
    errors[key] = [...(errors[key] ?? []), issue.message];
  }
  return errors;
}

const bookingInclude = {
  customer: true,
  car: { include: { brand: true } },
  route: true,
  paymentType: true,
} as const;

export async function getBookings() {
  return prisma.booking.findMany({
    include: bookingInclude,
    orderBy: { createdAt: "desc" },
  });
}

export async function getBookingByCode(code: string) {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;

  return prisma.booking.findFirst({
    where: {
      OR: [{ bookingCode: normalized }, { customer: { identityNumber: code.trim() } }],
    },
    include: bookingInclude,
    orderBy: { createdAt: "desc" },
  });
}

async function generateUniqueBookingCode(): Promise<string> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateBookingCode();
    const existing = await prisma.booking.findUnique({ where: { bookingCode: code } });
    if (!existing) return code;
  }
  return `DRV-${Date.now().toString().slice(-6)}`;
}

export async function createAdminBooking(
  input: AdminBookingInput,
): Promise<ActionResult<{ id: string; bookingCode: string }>> {
  const parsed = adminBookingSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid booking details",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  const startDate = normalizeDate(parsed.data.startDate);
  const endDate = normalizeDate(parsed.data.endDate);

  try {
    const created = await prisma.$transaction(async (tx) => {
      const [car, route, customer, paymentType] = await Promise.all([
        tx.car.findUnique({ where: { id: parsed.data.carId }, include: { brand: true } }),
        tx.route.findUnique({ where: { id: parsed.data.routeId } }),
        tx.customer.findUnique({ where: { id: parsed.data.customerId } }),
        tx.paymentType.findUnique({ where: { id: parsed.data.paymentTypeId } }),
      ]);

      if (!car) throw new Error("Selected vehicle does not exist.");
      if (car.status === "Maintenance") {
        throw new Error("Selected vehicle is currently under maintenance.");
      }
      if (!route) throw new Error("Selected route does not exist.");
      if (!customer) throw new Error("Selected customer does not exist.");
      if (!paymentType) throw new Error("Selected payment method does not exist.");

      // Anti double-booking check on overlapping Pending/Active dates
      const conflict = await tx.booking.findFirst({
        where: {
          carId: car.id,
          status: { in: ["Pending", "Active"] },
          startDate: { lte: endDate },
          endDate: { gte: startDate },
        },
      });

      if (conflict) {
        throw new Error(
          `${car.brand.name} ${car.model} is already reserved from ${formatDate(conflict.startDate)} to ${formatDate(conflict.endDate)} (${conflict.bookingCode}).`,
        );
      }

      // Server-side authoritative price calculation
      const { totalAmount } = calculateBookingTotal({
        dailyRate: car.dailyRate,
        basePrice: route.basePrice,
        startDate,
        endDate,
      });

      const bookingCode = await generateUniqueBookingCode();

      return tx.booking.create({
        data: {
          bookingCode,
          customerId: customer.id,
          carId: car.id,
          routeId: route.id,
          paymentTypeId: paymentType.id,
          startDate,
          endDate,
          totalAmount,
          status: "Pending",
          notes: parsed.data.notes || null,
        },
        select: { id: true, bookingCode: true },
      });
    });

    revalidatePath("/admin/bookings");
    revalidatePath("/admin");
    revalidatePath("/fleet");
    revalidatePath(`/fleet/${parsed.data.carId}`);
    return { success: true, data: created };
  } catch (error) {
    return { success: false, error: formatActionError(error, "Failed to create booking") };
  }
}

export async function createStorefrontBooking(
  input: StorefrontBookingInput,
): Promise<ActionResult<{ id: string; bookingCode: string; totalAmount: number }>> {
  const parsed = storefrontBookingSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Please review the highlighted fields.",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  const startDate = normalizeDate(parsed.data.startDate);
  const endDate = normalizeDate(parsed.data.endDate);

  try {
    const created = await prisma.$transaction(async (tx) => {
      const [car, route, paymentType] = await Promise.all([
        tx.car.findUnique({ where: { id: parsed.data.carId }, include: { brand: true } }),
        tx.route.findUnique({ where: { id: parsed.data.routeId } }),
        tx.paymentType.findUnique({ where: { id: parsed.data.paymentTypeId } }),
      ]);

      if (!car) throw new Error("Selected vehicle could not be found.");
      if (car.status === "Maintenance") {
        throw new Error("This vehicle is currently undergoing maintenance and unavailable.");
      }
      if (!route) throw new Error("Selected route is invalid.");
      if (!paymentType) throw new Error("Selected payment method is invalid.");

      const conflict = await tx.booking.findFirst({
        where: {
          carId: car.id,
          status: { in: ["Pending", "Active"] },
          startDate: { lte: endDate },
          endDate: { gte: startDate },
        },
      });

      if (conflict) {
        throw new Error(
          `Sorry, ${car.brand.name} ${car.model} is already booked from ${formatDate(conflict.startDate)} to ${formatDate(conflict.endDate)}. Please choose different dates.`,
        );
      }

      // Upsert customer cleanly by identityNumber (KTP)
      const customer = await tx.customer.upsert({
        where: { identityNumber: parsed.data.customerIdentityNumber },
        update: {
          name: parsed.data.customerName,
          phone: parsed.data.customerPhone,
          address: parsed.data.customerAddress,
        },
        create: {
          name: parsed.data.customerName,
          phone: parsed.data.customerPhone,
          address: parsed.data.customerAddress,
          identityNumber: parsed.data.customerIdentityNumber,
        },
      });

      const { totalAmount } = calculateBookingTotal({
        dailyRate: car.dailyRate,
        basePrice: route.basePrice,
        startDate,
        endDate,
      });

      const bookingCode = await generateUniqueBookingCode();

      return tx.booking.create({
        data: {
          bookingCode,
          customerId: customer.id,
          carId: car.id,
          routeId: route.id,
          paymentTypeId: paymentType.id,
          startDate,
          endDate,
          totalAmount,
          status: "Pending",
          notes: parsed.data.notes || null,
        },
        select: { id: true, bookingCode: true, totalAmount: true },
      });
    });

    revalidatePath("/admin/bookings");
    revalidatePath("/admin/customers");
    revalidatePath("/admin");
    revalidatePath("/fleet");
    revalidatePath(`/fleet/${parsed.data.carId}`);
    return { success: true, data: created };
  } catch (error) {
    return { success: false, error: formatActionError(error, "Unable to submit reservation") };
  }
}

export async function updateBookingStatus(
  id: string,
  nextStatus: BookingStatus,
): Promise<ActionResult<{ id: string; status: string }>> {
  const statusParsed = bookingStatusSchema.safeParse(nextStatus);
  if (!statusParsed.success) {
    return { success: false, error: "Invalid booking status" };
  }

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.booking.findUnique({
        where: { id },
        include: { car: true },
      });

      if (!existing) throw new Error("Booking not found.");
      if (!isValidStatusTransition(existing.status, statusParsed.data)) {
        throw new Error(
          `Cannot transition booking from "${existing.status}" to "${statusParsed.data}".`,
        );
      }

      if (statusParsed.data === "Active" && existing.car.status === "Maintenance") {
        throw new Error("Cannot activate booking while the vehicle is in Maintenance.");
      }

      const booking = await tx.booking.update({
        where: { id },
        data: { status: statusParsed.data },
        select: { id: true, status: true, carId: true },
      });

      if (statusParsed.data === "Active") {
        await tx.car.update({
          where: { id: booking.carId },
          data: { status: "Rented" },
        });
      } else if (statusParsed.data === "Completed" || statusParsed.data === "Cancelled") {
        const otherActive = await tx.booking.count({
          where: {
            carId: booking.carId,
            id: { not: booking.id },
            status: "Active",
          },
        });
        if (otherActive === 0 && existing.car.status !== "Maintenance") {
          await tx.car.update({
            where: { id: booking.carId },
            data: { status: "Available" },
          });
        }
      }

      return booking;
    });

    revalidatePath("/admin/bookings");
    revalidatePath("/admin/cars");
    revalidatePath("/admin");
    revalidatePath("/fleet");
    revalidatePath("/");
    return { success: true, data: updated };
  } catch (error) {
    return { success: false, error: formatActionError(error, "Failed to update booking status") };
  }
}

export async function deleteBooking(id: string): Promise<ActionResult> {
  try {
    await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id },
        include: { car: true },
      });
      if (!booking) throw new Error("Booking not found.");

      await tx.booking.delete({ where: { id } });

      if (booking.status === "Active" && booking.car.status !== "Maintenance") {
        const otherActive = await tx.booking.count({
          where: { carId: booking.carId, status: "Active" },
        });
        if (otherActive === 0) {
          await tx.car.update({
            where: { id: booking.carId },
            data: { status: "Available" },
          });
        }
      }
    });

    revalidatePath("/admin/bookings");
    revalidatePath("/admin/cars");
    revalidatePath("/admin");
    revalidatePath("/fleet");
    return { success: true };
  } catch (error) {
    return { success: false, error: formatActionError(error, "Failed to delete booking") };
  }
}

export async function getDashboardAnalytics() {
  const [cars, bookings, customerCount, routeCount] = await Promise.all([
    prisma.car.findMany({ include: { brand: true } }),
    prisma.booking.findMany({
      include: bookingInclude,
      orderBy: { createdAt: "desc" },
    }),
    prisma.customer.count(),
    prisma.route.count(),
  ]);

  const totalCars = cars.length;
  const availableCars = cars.filter((c) => c.status === "Available").length;
  const rentedCars = cars.filter((c) => c.status === "Rented").length;
  const maintenanceCars = cars.filter((c) => c.status === "Maintenance").length;

  const utilizationRate = totalCars > 0 ? Math.round((rentedCars / totalCars) * 100) : 0;

  const revenueBookings = bookings.filter((b) => b.status === "Completed" || b.status === "Active");
  const totalRevenue = revenueBookings.reduce((sum, b) => sum + b.totalAmount, 0);

  const pendingCount = bookings.filter((b) => b.status === "Pending").length;
  const activeCount = bookings.filter((b) => b.status === "Active").length;
  const completedCount = bookings.filter((b) => b.status === "Completed").length;
  const cancelledCount = bookings.filter((b) => b.status === "Cancelled").length;

  // Build last 6 months revenue trend
  const now = new Date();
  const monthlyRevenue = Array.from({ length: 6 }, (_, i) => {
    const monthDate = subMonths(now, 5 - i);
    const start = startOfMonth(monthDate);
    const end = endOfMonth(monthDate);
    const total = revenueBookings
      .filter((b) => {
        const d = new Date(b.createdAt);
        return d >= start && d <= end;
      })
      .reduce((sum, b) => sum + b.totalAmount, 0);
    return {
      month: format(monthDate, "MMM"),
      revenue: total,
    };
  });

  // Top performing cars by booking count
  const carStatsMap = new Map<
    string,
    { id: string; name: string; bookings: number; revenue: number; status: string }
  >();
  for (const car of cars) {
    carStatsMap.set(car.id, {
      id: car.id,
      name: `${car.brand.name} ${car.model}`,
      bookings: 0,
      revenue: 0,
      status: car.status,
    });
  }
  for (const b of bookings) {
    if (b.status === "Cancelled") continue;
    const entry = carStatsMap.get(b.carId);
    if (entry) {
      entry.bookings += 1;
      entry.revenue += b.totalAmount;
    }
  }

  const topCars = Array.from(carStatsMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return {
    kpis: {
      totalRevenue,
      activeBookings: activeCount,
      pendingBookings: pendingCount,
      utilizationRate,
      totalCars,
      availableCars,
      rentedCars,
      maintenanceCars,
      customerCount,
      routeCount,
      totalBookings: bookings.length,
    },
    statusDistribution: [
      { status: "Pending", count: pendingCount },
      { status: "Active", count: activeCount },
      { status: "Completed", count: completedCount },
      { status: "Cancelled", count: cancelledCount },
    ],
    monthlyRevenue,
    topCars,
    recentBookings: bookings.slice(0, 6),
  };
}
