import "server-only";
import { Prisma } from "@/generated/prisma/client";
import type { ContentStatus } from "@/generated/prisma/enums";
import { type Intent, slugify } from "./admin-input";

type Before = { slug: string; status: ContentStatus; publishedAt: Date | null } | null;

/** Works out the new status. The first publish date is kept when a page is edited or republished. */
export function nextStatus(before: Before, intent: Intent) {
  const status: ContentStatus =
    intent === "publish" ? "PUBLISHED" : intent === "unpublish" ? "DRAFT" : (before?.status ?? "DRAFT");
  return { status, publishedAt: before?.publishedAt ?? (status === "PUBLISHED" ? new Date() : null) };
}

/** When a page that was ever public changes address, the old one must lead to the new one. */
export async function keepOldAddress(tx: Prisma.TransactionClient, base: string, before: Before, slug: string) {
  const toPath = `${base}/${slug}`;
  await tx.redirect.deleteMany({ where: { fromPath: toPath } }); // never redirect a live page
  if (!before?.publishedAt || before.slug === slug) return;
  const fromPath = `${base}/${before.slug}`;
  await tx.redirect.updateMany({ where: { toPath: fromPath }, data: { toPath } }); // no chains
  await tx.redirect.upsert({ where: { fromPath }, update: { toPath }, create: { fromPath, toPath } });
}

/** Finds the category by name, or adds it. An empty name means no category. */
export async function categoryIdFor(tx: Prisma.TransactionClient, name: string) {
  const slug = slugify(name);
  if (!slug) return null;
  return (await tx.category.upsert({ where: { slug }, update: {}, create: { slug, name } })).id;
}

export const isDuplicate = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
