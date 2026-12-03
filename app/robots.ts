import type { MetadataRoute } from "next";
import { BUSINESS_CONFIG } from "@/lib/config/business";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/shop", "/product/", "/about"],
        disallow: ["/studio-manage", "/studio-manage/", "/api/"],
      },
    ],
    sitemap: `${BUSINESS_CONFIG.siteUrl}/sitemap.xml`,
  };
}
