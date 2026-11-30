import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/auth/signin", "/auth/signup"],
      disallow: ["/admin", "/candidate", "/dashboard", "/company-details", "/auth/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
