"use server";
import { updateTag } from "next/cache";
import { AlertInput, alertPublishErrors, type Intent, type SaveResult, slugify, zodErrors } from "@/lib/admin-input";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { isDuplicate, keepOldAddress, nextStatus } from "@/lib/publish";

export async function saveAlert(id: string | null, intent: Intent, form: FormData): Promise<SaveResult> {
  await requireAdmin();
  const parsed = AlertInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, errors: zodErrors(parsed.error) };

  const before = id ? await db.examAlert.findUniqueOrThrow({ where: { id } }) : null;
  const state = nextStatus(before, intent);
  if (state.status === "PUBLISHED") {
    const errors = alertPublishErrors(parsed.data);
    if (Object.keys(errors).length) return { ok: false, errors };
  }

  const { category, ...fields } = parsed.data;
  const categorySlug = slugify(category);
  try {
    const saved = await db.$transaction(async (tx) => {
      const categoryId = categorySlug
        ? (await tx.category.upsert({ where: { slug: categorySlug }, update: {}, create: { slug: categorySlug, name: category } })).id
        : null;
      const data = { ...fields, ...state, categoryId };
      await keepOldAddress(tx, "/exam-alerts", before, fields.slug);
      return before ? tx.examAlert.update({ where: { id: before.id }, data }) : tx.examAlert.create({ data });
    });
    updateTag("alerts"); // alert page, home page, banner and sitemap all refresh
    return { ok: true, id: saved.id };
  } catch (error) {
    if (isDuplicate(error)) return { ok: false, errors: { slug: "Another alert already uses this address" } };
    throw error;
  }
}

export async function setUrgent(id: string, isUrgent: boolean) {
  await requireAdmin();
  const urgentUntil = isUrgent ? new Date(Date.now() + 48 * 60 * 60 * 1000) : null;
  await db.examAlert.update({ where: { id }, data: { isUrgent, urgentUntil } });
  updateTag("alerts");
}
