import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { AdSlot } from "@/components/ad-slot";
import { Markdown } from "@/components/markdown";
import { Practice } from "@/components/practice";
import { getRedirect, getTrick, getTricks } from "@/lib/content";
import { absolute, JsonLd, pageMetadata, SITE } from "@/lib/seo";

type Props = PageProps<"/tricks/[slug]">;

export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const tricks = await getTricks();
  return tricks.length ? tricks.map(({ slug }) => ({ slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const trick = await getTrick((await params).slug);
  if (!trick) return { title: "Not found", robots: { index: false } };
  return pageMetadata({
    title: trick.seoTitle ?? trick.title,
    description: trick.seoDescription ?? trick.summary,
    path: `/tricks/${trick.slug}`,
    article: trick,
  });
}

export default async function TrickPage({ params }: Props) {
  const { slug } = await params;
  const trick = await getTrick(slug);
  if (!trick) {
    const moved = await getRedirect(`/tricks/${slug}`);
    if (moved) permanentRedirect(moved);
    notFound();
  }
  const hub = trick.subject === "MATH" ? { name: "Math tricks", path: "/tricks/math" } : { name: "Reasoning tricks", path: "/tricks/reasoning" };
  const url = absolute(`/tricks/${trick.slug}`);

  return (
    <article className="mx-auto max-w-3xl px-5 py-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: trick.title,
          description: trick.summary,
          datePublished: trick.publishedAt?.toISOString(),
          dateModified: trick.updatedAt.toISOString(),
          mainEntityOfPage: url,
          author: { "@type": "Organization", name: SITE.name, url: SITE.url },
          publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: hub.name, item: absolute(hub.path) },
            { "@type": "ListItem", position: 2, name: trick.title, item: url },
          ],
        }}
      />
      <Link href={hub.path} className="inline-grid min-h-11 place-items-center font-semibold text-pen underline underline-offset-4">{hub.name}</Link>
      <h1 className="mt-2 text-4xl font-extrabold">{trick.title}</h1>
      <p className="mt-3 text-xl text-muted">{trick.summary}</p>

      <ol className="mt-10 space-y-8">
        {trick.steps.map((step, i) => (
          <li key={step.title} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-4">
            <span className="grid size-9 place-items-center rounded-full bg-pen font-semibold text-white">{i + 1}</span>
            <div>
              <h2 className="pt-1.5 text-xl font-bold">{step.title}</h2>
              <div className="mt-2"><Markdown>{step.body}</Markdown></div>
            </div>
          </li>
        ))}
      </ol>

      {trick.videoUrl && (
        <p className="mt-10"><a href={trick.videoUrl} className="font-semibold text-pen underline underline-offset-4">Watch this trick as a reel</a></p>
      )}

      {trick.questions.length > 0 && (
        <section aria-labelledby="practice" className="mt-14">
          <h2 id="practice" className="text-2xl font-bold">Now try it yourself</h2>
          <div className="mt-6 space-y-10">
            {trick.questions.map((q, i) => (
              <Practice key={q.id} number={i + 1} question={{ id: q.id, prompt: q.prompt, options: q.options, answerIndex: q.answerIndex, explanation: q.explanation }} />
            ))}
          </div>
        </section>
      )}
      <AdSlot slot="1234567890" />
    </article>
  );
}
