"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/auth/requireAdmin";

const leadStatusSchema = z.enum(["NEW", "CONTACTED", "QUALIFIED", "CLOSED", "SPAM"]);

export async function updateInquiryStatusAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = leadStatusSchema.safeParse(String(formData.get("status") ?? ""));
  if (!id || !status.success) return;
  await prisma.inquiry.update({ where: { id }, data: { status: status.data } });
  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");
}

export async function updateRegistrationStatusAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = leadStatusSchema.safeParse(String(formData.get("status") ?? ""));
  if (!id || !status.success) return;
  await prisma.registration.update({ where: { id }, data: { status: status.data } });
  revalidatePath("/admin/registrations");
  revalidatePath("/admin");
}

export async function updateBookingStatusAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = leadStatusSchema.safeParse(String(formData.get("status") ?? ""));
  if (!id || !status.success) return;
  await prisma.bookingLead.update({ where: { id }, data: { status: status.data } });
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
}

