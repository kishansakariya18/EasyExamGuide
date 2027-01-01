import { ListHeader, Row } from "@/components/admin/list";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "Tricks" };

export default async function TricksAdmin() {
  await requireAdmin();
  const tricks = await db.trick.findMany({
    orderBy: { updatedAt: "desc" }, take: 200,
    select: { id: true, title: true, status: true, topic: true },
  });
  return (
    <>
      <ListHeader title="Tricks" newHref="/admin/tricks/new" newLabel="New trick" />
      <ul className="border-b border-line">
        {tricks.map((t) => (
          <Row key={t.id} href={`/admin/tricks/${t.id}`} title={t.title} status={t.status}>
            <span className="text-sm text-muted">{t.topic}</span>
          </Row>
        ))}
      </ul>
      {!tricks.length && <p className="text-muted">No tricks yet. Choose New trick to write the first one.</p>}
    </>
  );
}
