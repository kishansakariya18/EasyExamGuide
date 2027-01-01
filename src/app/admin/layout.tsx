import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <header className="bg-ink text-white">
        <div className="wrap flex flex-wrap items-center gap-x-6">
          <strong>Admin</strong>
          <nav aria-label="Admin" className="flex gap-6">
            <Link className="grid min-h-12 place-items-center font-semibold" href="/admin/alerts">Alerts</Link>
            <Link className="grid min-h-12 place-items-center font-semibold" href="/admin/tricks">Tricks</Link>
            <Link className="grid min-h-12 place-items-center font-semibold" href="/admin/posts">Blog</Link>
            <Link className="grid min-h-12 place-items-center" href="/">View site</Link>
          </nav>
        </div>
      </header>
      <main className="wrap py-8">
        <Suspense fallback={<p className="text-muted">Loading…</p>}>
          <Gate>{children}</Gate>
        </Suspense>
      </main>
    </>
  );
}

// Each page and action checks again, because a layout is not re-run on every navigation.
async function Gate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return children;
}
