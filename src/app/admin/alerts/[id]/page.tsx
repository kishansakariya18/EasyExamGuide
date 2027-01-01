import { notFound } from "next/navigation";
import { AlertForm } from "@/components/admin/alert-form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "Edit alert" };

export default async function EditAlert({ params, searchParams }: PageProps<"/admin/alerts/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const { done } = await searchParams;
  const [alert, categories] = await Promise.all([
    id === "new" ? null : db.examAlert.findUnique({ where: { id }, include: { category: true } }),
    db.category.findMany({ orderBy: { name: "asc" }, select: { name: true } }),
  ]);
  if (id !== "new" && !alert) notFound();
  return <AlertForm key={id} done={String(done ?? "")} alert={alert} categories={categories.map((c) => c.name)} />;
}
