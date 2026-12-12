import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Les adresses techniques des formulaires n'ont pas à être explorées.
      disallow: "/api/"
    },
    sitemap: "https://soudane-transit.com/sitemap.xml"
  };
}
