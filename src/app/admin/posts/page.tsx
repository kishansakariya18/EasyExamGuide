import { ListHeader, Row } from "@/components/admin/list";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "Blog" };

export default async function PostsAdmin() {
  await requireAdmin();
  const posts = await db.post.findMany({
    orderBy: { updatedAt: "desc" }, take: 200,
    select: { id: true, title: true, status: true, category: { select: { name: true } } },
  });
  return (
    <>
      <ListHeader title="Blog" newHref="/admin/posts/new" newLabel="New article" />
      <ul className="border-b border-line">
        {posts.map((t) => (
          <Row key={t.id} href={`/admin/posts/${t.id}`} title={t.title} status={t.status}>
            <span className="text-sm text-muted">{t.category?.name}</span>
          </Row>
        ))}
      </ul>
      {!posts.length && <p className="text-muted">No articles yet. Choose New article to write the first one.</p>}
    </>
  );
}
