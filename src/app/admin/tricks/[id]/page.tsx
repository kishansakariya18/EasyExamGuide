import { notFound } from "next/navigation";
import { TrickEditor } from "@/components/admin/trick-form";
import type { TrickForm } from "@/lib/admin-input";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "Edit trick" };

export default async function EditTrick({ params, searchParams }: PageProps<"/admin/tricks/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const { done } = await searchParams;
  const t = id === "new" ? null : await db.trick.findUnique({ where: { id }, include: { questions: { orderBy: { position: "asc" } } } });
  if (id !== "new" && !t) notFound();

  const initial: TrickForm = {
    title: t?.title ?? "", slug: t?.slug ?? "", summary: t?.summary ?? "",
    subject: t?.subject ?? "MATH", topic: t?.topic ?? "", difficulty: t?.difficulty ?? "EASY",
    videoUrl: t?.videoUrl ?? "", seoTitle: t?.seoTitle ?? "", seoDescription: t?.seoDescription ?? "",
    steps: (t?.steps as TrickForm["steps"] | undefined) ?? [{ title: "", body: "" }],
    questions: (t?.questions ?? []).map(({ prompt, options, answerIndex, explanation }) => ({ prompt, options, answerIndex, explanation })),
  };
  return <TrickEditor key={id} done={String(done ?? "")} id={t?.id ?? null} status={t?.status ?? "DRAFT"} initial={initial} />;
}
