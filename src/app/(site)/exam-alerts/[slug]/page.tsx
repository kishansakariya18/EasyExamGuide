import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { AdSlot } from "@/components/ad-slot";
import { Markdown } from "@/components/markdown";
import { getAlert, getLatestAlerts, getRedirect } from "@/lib/content";
import { absolute, JsonLd, pageMetadata, SITE } from "@/lib/seo";

type Props = PageProps<"/exam-alerts/[slug]">;

// Every alert is complete static HTML, and a wrong address returns a real 404.
export const ensureStatic = "navigation";

// Build the newest alerts ahead of time. Older ones are built on first visit, then cached.
export async function generateStaticParams() {
  const alerts = await getLatestAlerts(100);
  return alerts.length ? alerts.map(({ slug }) => ({ slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const alert = await getAlert(slug);
  if (!alert) return { title: "Not found", robots: { index: false } };
  return pageMetadata({
    title: alert.seoTitle ?? alert.title,
    description: alert.seoDescription ?? alert.summary,
    path: `/exam-alerts/${alert.slug}`,
    article: alert,
  });
}

const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "UTC" });

export default async function AlertPage({ params }: Props) {
  const { slug } = await params;
  const alert = await getAlert(slug);
  if (!alert) {
    const moved = await getRedirect(`/exam-alerts/${slug}`);
    if (moved) permanentRedirect(moved);
    notFound();
  }

  const facts = [
    ["Organisation", alert.organisation],
    ["Vacancies", alert.vacancies?.toLocaleString("en-IN")],
    ["Eligibility", alert.eligibility],
    ["Apply from", alert.applyStart && date.format(alert.applyStart)],
    ["Last date", alert.applyEnd && date.format(alert.applyEnd)],
    ["Exam date", alert.examDate && date.format(alert.examDate)],
  ].filter(([, value]) => value);

  return (
    <article className="mx-auto max-w-3xl px-5 py-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: alert.title,
          description: alert.summary,
          datePublished: alert.publishedAt?.toISOString(),
          dateModified: alert.updatedAt.toISOString(),
          mainEntityOfPage: absolute(`/exam-alerts/${alert.slug}`),
          author: { "@type": "Organization", name: SITE.name, url: SITE.url },
          publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
        }}
      />
      <Link href={alert.category ? `/exam-alerts/category/${alert.category.slug}` : "/exam-alerts"} className="inline-grid min-h-11 place-items-center font-semibold text-pen underline underline-offset-4">
        {alert.category ? `${alert.category.name} exam alerts` : "Exam alerts"}
      </Link>
      <h1 className="mt-2 text-4xl font-extrabold">{alert.title}</h1>
      <p className="mt-3 text-xl text-muted">{alert.summary}</p>
      <dl className="my-8 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-line py-5">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      <Markdown>{alert.body}</Markdown>
      <AdSlot slot="1234567890" />
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        {alert.applyUrl && <a href={alert.applyUrl} rel="noopener" className="grid min-h-12 place-items-center rounded-lg bg-pen px-6 font-bold text-white hover:bg-pen-deep">Apply on the official site</a>}
        {alert.notificationUrl && <a href={alert.notificationUrl} rel="noopener" className="font-semibold text-pen underline underline-offset-4">Official notification</a>}
        {alert.officialSite && <a href={alert.officialSite} rel="noopener" className="font-semibold text-pen underline underline-offset-4">Official website</a>}
      </div>
    </article>
  );
}
