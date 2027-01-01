import { ListHeader, Row } from "@/components/admin/list";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { setUrgent } from "./actions";

export const metadata = { title: "Alerts" };

export default async function AlertsAdmin() {
  await requireAdmin();
  const alerts = await db.examAlert.findMany({
    orderBy: { updatedAt: "desc" }, take: 200,
    select: { id: true, title: true, status: true, isUrgent: true, urgentUntil: true },
  });
  const now = new Date();
  return (
    <>
      <ListHeader title="Exam alerts" newHref="/admin/alerts/new" newLabel="New alert" />
      <ul className="border-b border-line">
        {alerts.map((a) => {
          const on = a.isUrgent && (!a.urgentUntil || a.urgentUntil > now);
          return (
            <Row key={a.id} href={`/admin/alerts/${a.id}`} title={a.title} status={a.status}>
              {a.status === "PUBLISHED" && (
                <form action={setUrgent.bind(null, a.id, !on)}>
                  <button className={`min-h-11 cursor-pointer rounded-lg border px-4 font-semibold ${on ? "border-alert bg-alert text-white" : "border-line"}`}>
                    {on ? "Turn off breaking banner" : "Show as breaking for 48 hours"}
                  </button>
                </form>
              )}
            </Row>
          );
        })}
      </ul>
      {!alerts.length && <p className="text-muted">No alerts yet. Choose New alert to write the first one.</p>}
    </>
  );
}
