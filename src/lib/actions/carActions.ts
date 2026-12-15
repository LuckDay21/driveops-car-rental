"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  ActionResult,
  CarInput,
  carSchema,
  FieldErrors,
  formatActionError,
} from "@/lib/validations";
import type { Car } from "@prisma/client";

function extractFieldErrors(issues: { path: PropertyKey[]; message: string }[]): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "root");
    errors[key] = [...(errors[key] ?? []), issue.message];
  }
  return errors;
}

export async function getCars() {
  return prisma.car.findMany({
    include: {
      brand: true,
      _count: { select: { bookings: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getPublicFleet() {
  return prisma.car.findMany({
    include: {
      brand: true,
      bookings: {
        where: { status: { in: ["Pending", "Active"] } },
        select: { id: true, startDate: true, endDate: true, status: true },
      },
    },
    orderBy: [{ status: "asc" }, { dailyRate: "asc" }],
  });
}

export async function getCarById(id: string) {
  return prisma.car.findUnique({
    where: { id },
    include: {
      brand: true,
      bookings: {
        where: {
          status: { in: ["Pending", "Active"] },
          endDate: { gte: new Date() },
        },
        select: { id: true, startDate: true, endDate: true, status: true },
        orderBy: { startDate: "asc" },
      },
    },
  });
}

export async function createCar(input: CarInput): Promise<ActionResult<Car>> {
  const parsed = carSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid car details",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  try {
    const car = await prisma.car.create({
      data: {
        brandId: parsed.data.brandId,
        model: parsed.data.model,
        year: parsed.data.year,
        category: parsed.data.category,
        transmission: parsed.data.transmission,
        fuelType: parsed.data.fuelType,
        seats: parsed.data.seats,
        registrationNumber: parsed.data.registrationNumber,
        dailyRate: parsed.data.dailyRate,
        status: parsed.data.status,
        description: parsed.data.description || null,
        imageUrl: parsed.data.imageUrl || null,
      },
    });
    revalidatePath("/admin/cars");
    revalidatePath("/admin");
    revalidatePath("/fleet");
    revalidatePath("/");
    return { success: true, data: car };
  } catch (error) {
    return { success: false, error: formatActionError(error, "Failed to create vehicle") };
  }
}

export async function updateCar(id: string, input: CarInput): Promise<ActionResult<Car>> {
  const parsed = carSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid car details",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  try {
    const car = await prisma.car.update({
      where: { id },
      data: {
        brandId: parsed.data.brandId,
        model: parsed.data.model,
        year: parsed.data.year,
        category: parsed.data.category,
        transmission: parsed.data.transmission,
        fuelType: parsed.data.fuelType,
        seats: parsed.data.seats,
        registrationNumber: parsed.data.registrationNumber,
        dailyRate: parsed.data.dailyRate,
        status: parsed.data.status,
        description: parsed.data.description || null,
        imageUrl: parsed.data.imageUrl || null,
      },
    });
    revalidatePath("/admin/cars");
    revalidatePath("/admin");
    revalidatePath("/fleet");
    revalidatePath(`/fleet/${id}`);
    revalidatePath("/");
    return { success: true, data: car };
  } catch (error) {
    return { success: false, error: formatActionError(error, "Failed to update vehicle") };
  }
}

export async function deleteCar(id: string): Promise<ActionResult> {
  try {
    await prisma.car.delete({ where: { id } });
    revalidatePath("/admin/cars");
    revalidatePath("/admin");
    revalidatePath("/fleet");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: formatActionError(error, "Cannot delete vehicle with existing booking records."),
    };
  }
}
