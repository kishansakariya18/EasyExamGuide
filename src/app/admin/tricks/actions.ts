"use server";
import { updateTag } from "next/cache";
import { type Intent, type SaveResult, type TrickForm, TrickInput, trickPublishErrors, zodErrors } from "@/lib/admin-input";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { isDuplicate, keepOldAddress, nextStatus } from "@/lib/publish";

export async function saveTrick(id: string | null, intent: Intent, form: TrickForm): Promise<SaveResult> {
  const user = await requireAdmin();
  const parsed = TrickInput.safeParse(form);
  if (!parsed.success) return { ok: false, errors: zodErrors(parsed.error) };

  const before = id ? await db.trick.findUniqueOrThrow({ where: { id } }) : null;
  const state = nextStatus(before, intent);
  if (state.status === "PUBLISHED") {
    const errors = trickPublishErrors(parsed.data);
    if (Object.keys(errors).length) return { ok: false, errors };
  }

  const { questions, ...fields } = parsed.data;
  const create = questions.map((q, position) => ({ ...q, position }));
  try {
    const saved = await db.$transaction(async (tx) => {
      await keepOldAddress(tx, "/tricks", before, fields.slug);
      const data = { ...fields, ...state };
      return before
        ? tx.trick.update({ where: { id: before.id }, data: { ...data, questions: { deleteMany: {}, create } } })
        : tx.trick.create({ data: { ...data, authorId: user.id, questions: { create } } });
    });
    updateTag("tricks");
    return { ok: true, id: saved.id };
  } catch (error) {
    if (isDuplicate(error)) return { ok: false, errors: { slug: "Another trick already uses this address" } };
    throw error;
  }
}
