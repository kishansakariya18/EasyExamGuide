import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { AdSlot } from "@/components/ad-slot";
import { Markdown } from "@/components/markdown";
import { postDate } from "@/components/post-list";
import { getLatestPosts, getPost, getRedirect } from "@/lib/content";
import { absolute, JsonLd, pageMetadata, SITE } from "@/lib/seo";

type Props = PageProps<"/blog/[slug]">;

export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const posts = await getLatestPosts(100);
  return posts.length ? posts.map(({ slug }) => ({ slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return { title: "Not found", robots: { index: false } };
  return pageMetadata({
    title: post.seoTitle ?? post.title,
    description: post.seoDescription ?? post.excerpt,
    path: `/blog/${post.slug}`,
    image: post.coverImage,
    article: post,
  });
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) {
    const moved = await getRedirect(`/blog/${slug}`);
    if (moved) permanentRedirect(moved);
    notFound();
  }
  return (
    <article className="mx-auto max-w-3xl px-5 py-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt,
          datePublished: post.publishedAt?.toISOString(),
          dateModified: post.updatedAt.toISOString(),
          mainEntityOfPage: absolute(`/blog/${post.slug}`),
          author: { "@type": "Organization", name: SITE.name, url: SITE.url },
          publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
        }}
      />
      <Link href="/blog" className="inline-grid min-h-11 place-items-center font-semibold text-pen underline underline-offset-4">Blog</Link>
      <h1 className="mt-2 text-4xl font-extrabold">{post.title}</h1>
      <p className="mt-3 text-xl text-muted">{post.excerpt}</p>
      {post.publishedAt && <p className="mt-3 mb-8 text-sm text-muted">Published <time dateTime={post.publishedAt.toISOString()}>{postDate.format(post.publishedAt)}</time></p>}
      <Markdown>{post.body}</Markdown>
      <AdSlot slot="1234567890" />
    </article>
  );
}
