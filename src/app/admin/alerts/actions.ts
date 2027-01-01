"use server";
import { updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

const AlertInput = z.object({
  title: z.string().min(10).max(120),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  summary: z.string().min(50).max(160),
  body: z.string().min(1),
  organisation: z.string().min(2),
});

export async function publishAlert(id: string, form: FormData) {
  await requireAdmin();
  const data = AlertInput.parse(Object.fromEntries(form));
  await db.examAlert.update({
    where: { id },
    data: { ...data, status: "PUBLISHED", publishedAt: new Date() },
  });
  updateTag("alerts"); // alert page, home page, banner and sitemap all refresh
}

export async function setUrgent(id: string, isUrgent: boolean) {
  await requireAdmin();
  const urgentUntil = isUrgent ? new Date(Date.now() + 48 * 60 * 60 * 1000) : null;
  await db.examAlert.update({ where: { id }, data: { isUrgent, urgentUntil } });
  updateTag("alerts");
}
