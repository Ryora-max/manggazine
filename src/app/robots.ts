import { MetadataRoute } from "next";
import { SITUS } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin/"] },
    ],
    sitemap: `${SITUS.base.replace(/\/$/, "")}/sitemap.xml`,
  };
}