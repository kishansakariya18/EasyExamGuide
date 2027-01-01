import type { MetadataRoute } from "next";
import { getSitemapEntries } from "@/lib/content";
import { absolute } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { alerts, tricks } = await getSitemapEntries();
  const section = (base: string, rows: { slug: string; updatedAt: Date }[]) =>
    rows.map((r) => ({ url: absolute(`${base}/${r.slug}`), lastModified: r.updatedAt }));

  return [
    ...["/", "/exam-alerts", "/tricks", "/tricks/math", "/tricks/reasoning"].map((p) => ({ url: absolute(p) })),
    ...section("/exam-alerts", alerts),
    ...section("/tricks", tricks),
  ];
}
