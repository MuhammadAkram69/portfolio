import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/site";

/** The site is one page; its sections are "#" links, which sitemaps ignore. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl }];
}
