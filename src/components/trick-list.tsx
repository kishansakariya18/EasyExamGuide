import Link from "next/link";
import type { TrickCard } from "@/lib/content";

export function TrickList({ tricks }: { tricks: TrickCard[] }) {
  if (!tricks.length) return <p className="text-muted">New tricks are on the way.</p>;
  return (
    <ul className="grid gap-x-10 sm:grid-cols-2">
      {tricks.map((t) => (
        <li key={t.slug} className="border-t border-line">
          <Link href={`/tricks/${t.slug}`} className="group block h-full py-5">
            <span className="text-sm text-muted">{t.topic}</span>
            <h3 className="mt-1 text-xl font-bold group-hover:text-pen">{t.title}</h3>
            <p className="mt-1 text-muted">{t.summary}</p>
            <p className="mt-2 text-sm font-semibold text-omr">
              {t._count.questions} practice {t._count.questions === 1 ? "question" : "questions"}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
