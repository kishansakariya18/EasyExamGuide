import { notFound } from "next/navigation";
import { PostForm } from "@/components/admin/post-form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "Edit article" };

export default async function EditPost({ params, searchParams }: PageProps<"/admin/posts/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const { done } = await searchParams;
  const [post, categories] = await Promise.all([
    id === "new" ? null : db.post.findUnique({ where: { id }, include: { category: true } }),
    db.category.findMany({ orderBy: { name: "asc" }, select: { name: true } }),
  ]);
  if (id !== "new" && !post) notFound();
  return <PostForm key={id} done={String(done ?? "")} post={post} categories={categories.map((c) => c.name)} />;
}
