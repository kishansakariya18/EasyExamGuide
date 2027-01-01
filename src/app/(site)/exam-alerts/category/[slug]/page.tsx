import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertRow } from "@/components/alert-row";
import { PostList } from "@/components/post-list";
import { getAlertCategories, getLatestAlerts, getLatestPosts } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

type Props = PageProps<"/exam-alerts/category/[slug]">;

export const ensureStatic = "navigation";

const find = async (slug: string) => (await getAlertCategories()).find((c) => c.slug === slug);
const about = (c: { name: string; description: string | null }) =>
  c.description ?? `Latest ${c.name} notifications, admit cards, exam dates, answer keys and results, with official links.`;

export async function generateStaticParams() {
  const categories = await getAlertCategories();
  return categories.length ? categories.map(({ slug }) => ({ slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await find((await params).slug);
  if (!category) return { title: "Not found", robots: { index: false } };
  return pageMetadata({ title: `${category.name} exam alerts`, description: about(category), path: `/exam-alerts/category/${category.slug}` });
}

export default async function CategoryPage({ params }: Props) {
  const category = await find((await params).slug);
  if (!category) notFound();
  const [alerts, posts] = await Promise.all([getLatestAlerts(200, category.slug), getLatestPosts(6, category.slug)]);
  return (
    <div className="wrap py-10">
      <Link href="/exam-alerts" className="inline-grid min-h-11 place-items-center font-semibold text-pen underline underline-offset-4">All exam alerts</Link>
      <h1 className="mt-2 text-4xl font-extrabold">{category.name} exam alerts</h1>
      <p className="mt-3 mb-8 max-w-2xl text-lg text-muted">{about(category)}</p>
      <ul className="border-b border-line">{alerts.map((a) => <AlertRow key={a.slug} alert={a} />)}</ul>
      {posts.length > 0 && (
        <section aria-labelledby="posts" className="pt-14">
          <h2 id="posts" className="mb-5 text-3xl font-extrabold">{category.name} articles</h2>
          <PostList posts={posts} />
        </section>
      )}
    </div>
  );
}
