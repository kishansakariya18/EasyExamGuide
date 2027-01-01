import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import type { Locale, Subject } from "@/generated/prisma/enums";
import { db } from "./db";

// Every query takes a language. English is the default until /hi and /gu are added.
const live = (locale: Locale) => ({ status: "PUBLISHED" as const, locale });

export async function getAlert(slug: string, locale: Locale = "EN") {
  "use cache";
  cacheLife("max");
  cacheTag("alerts");
  return db.examAlert.findFirst({ where: { slug, ...live(locale) }, include: { category: true } });
}

export async function getLatestAlerts(take = 20, locale: Locale = "EN") {
  "use cache";
  cacheLife("max");
  cacheTag("alerts");
  return db.examAlert.findMany({
    where: live(locale),
    orderBy: { publishedAt: "desc" },
    take,
    select: {
      slug: true, title: true, summary: true, type: true, organisation: true,
      vacancies: true, applyEnd: true, publishedAt: true, category: { select: { name: true } },
    },
  });
}
export type AlertCard = Awaited<ReturnType<typeof getLatestAlerts>>[number];

export async function getUrgentAlert(locale: Locale = "EN") {
  "use cache";
  cacheLife("hours"); // so urgentUntil switches the banner off within about an hour
  cacheTag("alerts");
  return db.examAlert.findFirst({
    where: {
      ...live(locale),
      isUrgent: true,
      OR: [{ urgentUntil: null }, { urgentUntil: { gt: new Date() } }],
    },
    orderBy: { publishedAt: "desc" },
    select: { slug: true, title: true },
  });
}

const Steps = z.array(z.object({ title: z.string(), body: z.string() }));

export async function getTrick(slug: string, locale: Locale = "EN") {
  "use cache";
  cacheLife("max");
  cacheTag("tricks");
  const trick = await db.trick.findFirst({
    where: { slug, ...live(locale) },
    include: { questions: { orderBy: { position: "asc" } } },
  });
  return trick && { ...trick, steps: Steps.parse(trick.steps) };
}

export async function getTricks(
  { subject, take = 200 }: { subject?: Subject; take?: number } = {},
  locale: Locale = "EN",
) {
  "use cache";
  cacheLife("max");
  cacheTag("tricks");
  return db.trick.findMany({
    where: { ...live(locale), subject },
    orderBy: { publishedAt: "desc" },
    take,
    select: {
      slug: true, title: true, summary: true, subject: true, topic: true, difficulty: true,
      _count: { select: { questions: true } },
    },
  });
}
export type TrickCard = Awaited<ReturnType<typeof getTricks>>[number];

/** Where an old address now leads, if the page was renamed. */
export async function getRedirect(path: string) {
  "use cache";
  cacheLife("max");
  cacheTag("alerts", "tricks");
  return (await db.redirect.findUnique({ where: { fromPath: path } }))?.toPath ?? null;
}

/** Everything the sitemap needs: only live pages, with real edit dates. */
export async function getSitemapEntries(locale: Locale = "EN") {
  "use cache";
  cacheLife("max");
  cacheTag("alerts", "posts", "tricks", "courses");
  const args = { where: live(locale), select: { slug: true, updatedAt: true } };
  const [alerts, tricks] = await Promise.all([db.examAlert.findMany(args), db.trick.findMany(args)]);
  return { alerts, tricks }; // add posts and courses when their pages exist
}
