import type { MetadataRoute } from "next";
import { tools } from "@/lib/tools";
import { siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl },
    ...tools.map((tool) => ({ url: `${siteUrl}${tool.href}` })),
    { url: `${siteUrl}/privacy` },
  ];
}
