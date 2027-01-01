import Link from "next/link";
import type { AlertCard } from "@/lib/content";

export const TYPE_LABEL: Record<AlertCard["type"], string> = {
  NOTIFICATION: "Notification", ADMIT_CARD: "Admit card", EXAM_DATE: "Exam date",
  ANSWER_KEY: "Answer key", RESULT: "Result", SYLLABUS: "Syllabus",
};

const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function AlertRow({ alert: a }: { alert: AlertCard }) {
  return (
    <li className="border-t border-line">
      <Link href={`/exam-alerts/${a.slug}`} className="group flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:gap-6">
        <span className="shrink-0 text-sm font-semibold text-alert sm:w-28">{TYPE_LABEL[a.type]}</span>
        <span className="flex-1">
          <span className="block text-lg font-bold leading-snug group-hover:text-pen">{a.title}</span>
          <span className="text-sm text-muted">{a.organisation}{a.vacancies ? `, ${a.vacancies.toLocaleString("en-IN")} vacancies` : ""}</span>
        </span>
        {a.applyEnd && <span className="shrink-0 text-sm"><span className="text-muted">Last date </span><strong>{day.format(a.applyEnd)}</strong></span>}
      </Link>
    </li>
  );
}
