import { z } from "zod";

/** Turns "Square any number ending in 5" into "square-any-number-ending-in-5". */
export const slugify = (text: string) =>
  text.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");

export type Intent = "save" | "publish" | "unpublish";
export type SaveResult = { ok: true; id: string } | { ok: false; errors: Record<string, string> };

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens");
const title = z.string().trim().min(3, "Add a title").max(120, "Keep the title under 120 characters");
const optional = z.string().trim().transform((v) => v || null);
const link = optional.refine((v) => !v || /^https?:\/\/\S+$/.test(v), "Start the link with https://");
const date = optional
  .refine((v) => !v || !Number.isNaN(Date.parse(v)), "Enter a valid date")
  .transform((v) => (v ? new Date(v) : null));

export const ALERT_TYPES = ["NOTIFICATION", "ADMIT_CARD", "EXAM_DATE", "ANSWER_KEY", "RESULT", "SYLLABUS"] as const;

// Drafts need only a title and an address. Publishing also runs the checks further down.
export const AlertInput = z.object({
  title,
  slug: slug.refine((s) => s !== "category", "This address is used by a list page"),
  summary: z.string().trim().max(200, "Keep the summary under 200 characters"),
  body: z.string(),
  type: z.enum(ALERT_TYPES),
  organisation: z.string().trim(),
  category: z.string().trim().max(40, "Keep the category under 40 characters"),
  vacancies: optional
    .refine((v) => !v || /^\d{1,8}$/.test(v), "Enter a whole number")
    .transform((v) => (v ? Number(v) : null)),
  eligibility: optional,
  applyStart: date, applyEnd: date, examDate: date,
  notificationUrl: link, applyUrl: link, officialSite: link,
  seoTitle: optional, seoDescription: optional,
});

export function alertPublishErrors(a: z.output<typeof AlertInput>) {
  const e: Record<string, string> = {};
  if (a.summary.length < 30) e.summary = "Write at least 30 characters. Google shows this under the title";
  if (!a.body.trim()) e.body = "Add the alert details";
  if (!a.organisation) e.organisation = "Add the organisation";
  if (!a.notificationUrl && !a.officialSite) e.officialSite = "Add an official link so students can check the facts";
  if (a.applyStart && a.applyEnd && a.applyEnd < a.applyStart) e.applyEnd = "The last date is before the start date";
  return e;
}

export const PostInput = z.object({
  title, slug,
  excerpt: z.string().trim().max(200, "Keep the summary under 200 characters"),
  body: z.string(),
  category: z.string().trim().max(40, "Keep the category under 40 characters"),
  seoTitle: optional, seoDescription: optional,
});

export function postPublishErrors(p: z.output<typeof PostInput>) {
  const e: Record<string, string> = {};
  if (p.excerpt.length < 30) e.excerpt = "Write at least 30 characters. Google shows this under the title";
  if (!p.body.trim()) e.body = "Write the article";
  return e;
}

export const TrickInput = z.object({
  title,
  slug: slug.refine((s) => !["math", "reasoning"].includes(s), "This address is used by a list page"),
  summary: z.string().trim().max(200, "Keep the summary under 200 characters"),
  subject: z.enum(["MATH", "REASONING"]),
  topic: z.string().trim().max(60, "Keep the topic under 60 characters"),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  videoUrl: link, seoTitle: optional, seoDescription: optional,
  steps: z.array(z.object({ title: z.string().trim(), body: z.string().trim() })).max(20),
  questions: z
    .array(z.object({
      prompt: z.string().trim(),
      options: z.array(z.string().trim()).length(4),
      answerIndex: z.number().int().min(0).max(3),
      explanation: z.string().trim(),
    }))
    .max(20),
});
export type TrickForm = z.input<typeof TrickInput>;

export function trickPublishErrors(t: z.output<typeof TrickInput>) {
  const e: Record<string, string> = {};
  if (t.summary.length < 30) e.summary = "Write at least 30 characters. Google shows this under the title";
  if (!t.topic) e.topic = "Add a topic, such as Percentage";
  if (!t.steps.length) e.steps = "Add at least one step";
  t.steps.forEach((s, i) => { if (!s.title || !s.body) e[`steps.${i}`] = "Fill in the heading and the explanation"; });
  t.questions.forEach((q, i) => {
    if (!q.prompt || q.options.some((o) => !o)) e[`questions.${i}`] = "Fill in the question and all four options";
    else if (new Set(q.options).size < 4) e[`questions.${i}`] = "Two options are the same";
    else if (!q.explanation) e[`questions.${i}`] = "Add a short explanation of the answer";
  });
  return e;
}

/** First message per field, keyed the way the forms look them up. */
export function zodErrors(error: z.ZodError) {
  const e: Record<string, string> = {};
  for (const i of error.issues) e[i.path.slice(0, 2).join(".")] ??= i.message;
  return e;
}
