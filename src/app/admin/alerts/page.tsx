import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { setUrgent } from "./actions";

export const metadata = { title: "Alerts", robots: { index: false } };

export default function AlertsAdmin() {
  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="text-2xl font-bold">Exam alerts</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <AlertTable />
      </Suspense>
    </main>
  );
}

async function AlertTable() {
  await requireAdmin();
  const alerts = await db.examAlert.findMany({ orderBy: { updatedAt: "desc" }, take: 50 });
  return (
    <ul>
      {alerts.map((a) => (
        <li key={a.id} className="flex justify-between border-b py-3">
          <span>{a.title} ({a.status.toLowerCase()})</span>
          <form action={setUrgent.bind(null, a.id, !a.isUrgent)}>
            <button>{a.isUrgent ? "Turn banner off" : "Make breaking"}</button>
          </form>
        </li>
      ))}
    </ul>
  );
}
