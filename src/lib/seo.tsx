import type { Metadata } from "next";
import type { Thing, WithContext } from "schema-dts";

export const SITE = {
  name: "Easy Exam Guide",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  live: process.env.SITE_LIVE === "true", // until then, Google is told not to list the site
  description: "Exam alerts, math and reasoning tricks, and courses for competitive exams.",
  social: [
    { name: "Instagram", url: "https://www.instagram.com/easy_exam_tricks/" },
    { name: "Facebook", url: "https://www.facebook.com/easy.exams" },
  ],
};

export const absolute = (path: string) => new URL(path, SITE.url).toString();

type PageSeo = {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  article?: { publishedAt: Date | null; updatedAt: Date };
};

/** One function builds title, description, canonical, Open Graph and Twitter tags. */
export function pageMetadata({ title, description, path, image, article }: PageSeo): Metadata {
  const images = [image ?? "/og-default.png"]; // 1200 x 630, in public/
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE.name,
      locale: "en_IN",
      images,
      ...(article
        ? {
            type: "article" as const,
            publishedTime: article.publishedAt?.toISOString(),
            modifiedTime: article.updatedAt.toISOString(),
          }
        : { type: "website" as const }),
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Structured data. The replace() stops content from breaking out of the script tag. */
export function JsonLd<T extends Thing>({ data }: { data: WithContext<T> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
