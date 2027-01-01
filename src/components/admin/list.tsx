import Link from "next/link";

const STATUS = {
  PUBLISHED: { label: "Live", style: "text-correct" },
  DRAFT: { label: "Draft", style: "text-muted" },
  ARCHIVED: { label: "Archived", style: "text-muted" },
};

export function ListHeader({ title, newHref, newLabel }: { title: string; newHref: string; newLabel: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-3xl font-extrabold">{title}</h1>
      <Link href={newHref} className="grid min-h-12 place-items-center rounded-lg bg-pen px-5 font-bold text-white hover:bg-pen-deep">{newLabel}</Link>
    </div>
  );
}

export function Row({ href, title, status, children }: { href: string; title: string; status: keyof typeof STATUS; children?: React.ReactNode }) {
  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-line py-2">
      <span className={`w-16 text-sm font-semibold ${STATUS[status].style}`}>{STATUS[status].label}</span>
      <Link href={href} className="grid min-h-11 flex-1 basis-60 items-center font-semibold hover:text-pen">{title || "Untitled"}</Link>
      {children}
    </li>
  );
}
