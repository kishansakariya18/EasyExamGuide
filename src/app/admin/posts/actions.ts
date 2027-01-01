"use server";
import { updateTag } from "next/cache";
import { type Intent, PostInput, postPublishErrors, type SaveResult, zodErrors } from "@/lib/admin-input";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { categoryIdFor, isDuplicate, keepOldAddress, nextStatus } from "@/lib/publish";

export async function savePost(id: string | null, intent: Intent, form: FormData): Promise<SaveResult> {
  const user = await requireAdmin();
  const parsed = PostInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, errors: zodErrors(parsed.error) };

  const before = id ? await db.post.findUniqueOrThrow({ where: { id } }) : null;
  const state = nextStatus(before, intent);
  if (state.status === "PUBLISHED") {
    const errors = postPublishErrors(parsed.data);
    if (Object.keys(errors).length) return { ok: false, errors };
  }

  const { category, ...fields } = parsed.data;
  try {
    const saved = await db.$transaction(async (tx) => {
      const categoryId = await categoryIdFor(tx, category);
      const data = { ...fields, ...state, categoryId };
      await keepOldAddress(tx, "/blog", before, fields.slug);
      return before ? tx.post.update({ where: { id: before.id }, data }) : tx.post.create({ data: { ...data, authorId: user.id } });
    });
    updateTag("posts");
    return { ok: true, id: saved.id };
  } catch (error) {
    if (isDuplicate(error)) return { ok: false, errors: { slug: "Another article already uses this address" } };
    throw error;
  }
}
