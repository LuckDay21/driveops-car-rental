"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  ActionResult,
  CustomerInput,
  customerSchema,
  FieldErrors,
  formatActionError,
} from "@/lib/validations";
import type { Customer } from "@prisma/client";

function extractFieldErrors(issues: { path: PropertyKey[]; message: string }[]): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "root");
    errors[key] = [...(errors[key] ?? []), issue.message];
  }
  return errors;
}

export async function getCustomers() {
  return prisma.customer.findMany({
    include: {
      _count: { select: { bookings: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function createCustomer(input: CustomerInput): Promise<ActionResult<Customer>> {
  const parsed = customerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid customer data",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  try {
    const customer = await prisma.customer.create({ data: parsed.data });
    revalidatePath("/admin/customers");
    revalidatePath("/admin/bookings");
    return { success: true, data: customer };
  } catch (error) {
    return { success: false, error: formatActionError(error, "Failed to create customer") };
  }
}

export async function updateCustomer(
  id: string,
  input: CustomerInput,
): Promise<ActionResult<Customer>> {
  const parsed = customerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid customer data",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  try {
    const customer = await prisma.customer.update({
      where: { id },
      data: parsed.data,
    });
    revalidatePath("/admin/customers");
    revalidatePath("/admin/bookings");
    return { success: true, data: customer };
  } catch (error) {
    return { success: false, error: formatActionError(error, "Failed to update customer") };
  }
}

export async function deleteCustomer(id: string): Promise<ActionResult> {
  try {
    await prisma.customer.delete({ where: { id } });
    revalidatePath("/admin/customers");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: formatActionError(error, "Cannot delete customer with existing bookings."),
    };
  }
}
