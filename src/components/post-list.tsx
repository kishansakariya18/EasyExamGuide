import Link from "next/link";
import type { PostCard } from "@/lib/content";

export const postDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" });

export function PostList({ posts }: { posts: PostCard[] }) {
  return (
    <ul className="grid gap-x-10 sm:grid-cols-2">
      {posts.map((p) => (
        <li key={p.slug} className="border-t border-line">
          <Link href={`/blog/${p.slug}`} className="group block h-full py-5">
            <span className="text-sm text-muted">{[p.category?.name, p.publishedAt && postDate.format(p.publishedAt)].filter(Boolean).join(", ")}</span>
            <h3 className="mt-1 text-xl font-bold group-hover:text-pen">{p.title}</h3>
            <p className="mt-1 text-muted">{p.excerpt}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
