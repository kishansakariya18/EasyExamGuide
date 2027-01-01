import { AlertFeed } from "@/components/alert-feed";
import { getLatestAlerts } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

const description = "Latest notifications, admit cards, exam dates, answer keys and results for competitive exams, with official links.";
export const metadata = pageMetadata({ title: "Exam alerts", description, path: "/exam-alerts" });

export default async function AlertsPage() {
  const alerts = await getLatestAlerts(200);
  return (
    <div className="wrap py-10">
      <h1 className="text-4xl font-extrabold">Exam alerts</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">{description}</p>
      <AlertFeed alerts={alerts} />
    </div>
  );
}
