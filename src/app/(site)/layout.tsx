import Link from "next/link";
import { getUrgentAlert } from "@/lib/content";
import { SITE } from "@/lib/seo";

const NAV = [
  { href: "/exam-alerts", label: "Exam alerts" },
  { href: "/tricks/math", label: "Math" },
  { href: "/tricks/reasoning", label: "Reasoning" },
  { href: "/blog", label: "Blog" },
];

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const urgent = await getUrgentAlert();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only">Skip to content</a>
      {urgent && (
        <Link href={`/exam-alerts/${urgent.slug}`} className="block bg-alert text-white">
          <span className="wrap block py-2.5"><strong>Breaking:</strong> <span className="underline underline-offset-4">{urgent.title}</span></span>
        </Link>
      )}
      <header className="border-b border-line">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-8 py-2">
          <Link href="/" className="grid min-h-11 place-items-center text-xl font-extrabold text-pen">{SITE.name}</Link>
          <nav aria-label="Main" className="flex gap-5 sm:gap-6">
            {NAV.map((n) => <Link key={n.href} href={n.href} className="grid min-h-11 place-items-center font-semibold hover:text-pen">{n.label}</Link>)}
          </nav>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="mt-16 bg-ink text-white">
        <div className="wrap flex flex-col gap-4 py-10 sm:flex-row sm:justify-between">
          <div>
            <p className="text-lg font-bold">{SITE.name}</p>
            <p className="max-w-md text-white/75">Always confirm dates and eligibility on the official website before you apply.</p>
          </div>
          <ul className="flex gap-6">
            {SITE.social.map((s) => <li key={s.url}><a href={s.url} className="underline underline-offset-4">{s.name}</a></li>)}
          </ul>
        </div>
      </footer>
    </>
  );
}
