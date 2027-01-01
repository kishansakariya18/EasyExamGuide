import type { MetadataRoute } from "next";
import { getAlertCategories, getSitemapEntries } from "@/lib/content";
import { absolute } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ alerts, posts, tricks }, categories] = await Promise.all([getSitemapEntries(), getAlertCategories()]);
  const section = (base: string, rows: { slug: string; updatedAt: Date }[]) =>
    rows.map((r) => ({ url: absolute(`${base}/${r.slug}`), lastModified: r.updatedAt }));

  return [
    ...["/", "/exam-alerts", "/tricks", "/tricks/math", "/tricks/reasoning", ...(posts.length ? ["/blog"] : [])].map((p) => ({ url: absolute(p) })),
    ...categories.map((c) => ({ url: absolute(`/exam-alerts/category/${c.slug}`) })),
    ...section("/exam-alerts", alerts),
    ...section("/blog", posts),
    ...section("/tricks", tricks),
  ];
}
