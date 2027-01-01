import Link from "next/link";
import type { Subject } from "@/generated/prisma/enums";
import { getTricks } from "@/lib/content";
import { TrickList } from "./trick-list";

const TABS = [
  { href: "/tricks", label: "All", subject: undefined },
  { href: "/tricks/math", label: "Math", subject: "MATH" },
  { href: "/tricks/reasoning", label: "Reasoning", subject: "REASONING" },
] as const;

export async function TricksHub({ title, intro, subject }: { title: string; intro: string; subject?: Subject }) {
  const tricks = await getTricks({ subject });
  return (
    <div className="wrap py-10">
      <h1 className="text-4xl font-extrabold">{title}</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">{intro}</p>
      <nav aria-label="Subject" className="mt-6 mb-8 flex gap-2">
        {TABS.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            aria-current={t.subject === subject ? "page" : undefined}
            className="grid min-h-11 place-items-center rounded-full border border-line px-5 font-semibold aria-[current=page]:border-pen aria-[current=page]:bg-pen aria-[current=page]:text-white"
          >
            {t.label}
          </Link>
        ))}
      </nav>
      <TrickList tricks={tricks} />
    </div>
  );
}
