"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  ActionResult,
  BrandInput,
  brandSchema,
  FieldErrors,
  formatActionError,
} from "@/lib/validations";
import type { Brand } from "@prisma/client";

function extractFieldErrors(issues: { path: PropertyKey[]; message: string }[]): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "root");
    errors[key] = [...(errors[key] ?? []), issue.message];
  }
  return errors;
}

export async function getBrands() {
  return prisma.brand.findMany({
    include: { _count: { select: { cars: true } } },
    orderBy: { name: "asc" },
  });
}

export async function createBrand(input: BrandInput): Promise<ActionResult<Brand>> {
  const parsed = brandSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid brand data",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  try {
    const brand = await prisma.brand.create({ data: { name: parsed.data.name } });
    revalidatePath("/admin/brands");
    revalidatePath("/admin/cars");
    revalidatePath("/fleet");
    return { success: true, data: brand };
  } catch (error) {
    return { success: false, error: formatActionError(error, "Failed to create brand") };
  }
}

export async function updateBrand(id: string, input: BrandInput): Promise<ActionResult<Brand>> {
  const parsed = brandSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid brand data",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  try {
    const brand = await prisma.brand.update({
      where: { id },
      data: { name: parsed.data.name },
    });
    revalidatePath("/admin/brands");
    revalidatePath("/admin/cars");
    revalidatePath("/fleet");
    return { success: true, data: brand };
  } catch (error) {
    return { success: false, error: formatActionError(error, "Failed to update brand") };
  }
}

export async function deleteBrand(id: string): Promise<ActionResult> {
  try {
    await prisma.brand.delete({ where: { id } });
    revalidatePath("/admin/brands");
    revalidatePath("/admin/cars");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: formatActionError(error, "Cannot delete a brand that still has vehicles assigned."),
    };
  }
}
