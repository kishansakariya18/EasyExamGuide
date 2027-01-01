import Link from "next/link";
import { AlertFeed } from "@/components/alert-feed";
import { getAlertCategories, getLatestAlerts } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

const description = "Latest notifications, admit cards, exam dates, answer keys and results for competitive exams, with official links.";
export const metadata = pageMetadata({ title: "Exam alerts", description, path: "/exam-alerts" });

export default async function AlertsPage() {
  const [alerts, categories] = await Promise.all([getLatestAlerts(200), getAlertCategories()]);
  return (
    <div className="wrap py-10">
      <h1 className="text-4xl font-extrabold">Exam alerts</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">{description}</p>
      {categories.length > 0 && (
        <nav aria-label="Exam categories" className="mt-6 flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link key={c.slug} href={`/exam-alerts/category/${c.slug}`} className="grid min-h-11 place-items-center rounded-full border border-line px-5 font-semibold hover:border-pen hover:text-pen">{c.name}</Link>
          ))}
        </nav>
      )}
      <AlertFeed alerts={alerts} />
    </div>
  );
}
