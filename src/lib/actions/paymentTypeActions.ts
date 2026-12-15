"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  ActionResult,
  FieldErrors,
  formatActionError,
  PaymentTypeInput,
  paymentTypeSchema,
} from "@/lib/validations";
import type { PaymentType } from "@prisma/client";

function extractFieldErrors(issues: { path: PropertyKey[]; message: string }[]): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "root");
    errors[key] = [...(errors[key] ?? []), issue.message];
  }
  return errors;
}

export async function getPaymentTypes() {
  return prisma.paymentType.findMany({
    include: { _count: { select: { bookings: true } } },
    orderBy: { name: "asc" },
  });
}

export async function createPaymentType(
  input: PaymentTypeInput,
): Promise<ActionResult<PaymentType>> {
  const parsed = paymentTypeSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid payment method",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  try {
    const paymentType = await prisma.paymentType.create({ data: parsed.data });
    revalidatePath("/admin/payment-types");
    revalidatePath("/admin/bookings");
    revalidatePath("/fleet");
    return { success: true, data: paymentType };
  } catch (error) {
    return { success: false, error: formatActionError(error, "Failed to create payment method") };
  }
}

export async function updatePaymentType(
  id: string,
  input: PaymentTypeInput,
): Promise<ActionResult<PaymentType>> {
  const parsed = paymentTypeSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid payment method",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  try {
    const paymentType = await prisma.paymentType.update({ where: { id }, data: parsed.data });
    revalidatePath("/admin/payment-types");
    revalidatePath("/admin/bookings");
    return { success: true, data: paymentType };
  } catch (error) {
    return { success: false, error: formatActionError(error, "Failed to update payment method") };
  }
}

export async function deletePaymentType(id: string): Promise<ActionResult> {
  try {
    await prisma.paymentType.delete({ where: { id } });
    revalidatePath("/admin/payment-types");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: formatActionError(error, "Cannot delete payment method used by bookings."),
    };
  }
}
