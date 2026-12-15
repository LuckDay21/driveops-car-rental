"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  ActionResult,
  FieldErrors,
  formatActionError,
  RouteInput,
  routeSchema,
} from "@/lib/validations";
import type { Route } from "@prisma/client";

function extractFieldErrors(issues: { path: PropertyKey[]; message: string }[]): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "root");
    errors[key] = [...(errors[key] ?? []), issue.message];
  }
  return errors;
}

export async function getRoutes() {
  return prisma.route.findMany({
    include: { _count: { select: { bookings: true } } },
    orderBy: [{ origin: "asc" }, { destination: "asc" }],
  });
}

export async function createRoute(input: RouteInput): Promise<ActionResult<Route>> {
  const parsed = routeSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid route details",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  try {
    const route = await prisma.route.create({ data: parsed.data });
    revalidatePath("/admin/routes");
    revalidatePath("/admin/bookings");
    revalidatePath("/fleet");
    return { success: true, data: route };
  } catch (error) {
    return { success: false, error: formatActionError(error, "Failed to create route") };
  }
}

export async function updateRoute(id: string, input: RouteInput): Promise<ActionResult<Route>> {
  const parsed = routeSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid route details",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  try {
    const route = await prisma.route.update({ where: { id }, data: parsed.data });
    revalidatePath("/admin/routes");
    revalidatePath("/admin/bookings");
    revalidatePath("/fleet");
    return { success: true, data: route };
  } catch (error) {
    return { success: false, error: formatActionError(error, "Failed to update route") };
  }
}

export async function deleteRoute(id: string): Promise<ActionResult> {
  try {
    await prisma.route.delete({ where: { id } });
    revalidatePath("/admin/routes");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: formatActionError(error, "Cannot delete a route referenced by bookings."),
    };
  }
}
