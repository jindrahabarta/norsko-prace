import type { MetadataRoute } from "next";

/**
 * Roboti, kteří sbírají obsah pro trénink modelů nebo pro SEO nástroje.
 *
 * Nepřivádějí návštěvníky, ale na webu s ~900 detaily inzerátů dokážou udělat
 * víc dotazů než vyhledávače dohromady — a každý z nich je serverový render.
 * `Google-Extended` řídí jen použití pro AI, na pozici ve vyhledávání nemá vliv.
 */
const AI_AND_SCRAPER_BOTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-Web",
  "anthropic-ai",
  "PerplexityBot",
  "CCBot",
  "Google-Extended",
  "Applebot-Extended",
  "meta-externalagent",
  "Bytespider",
  "Amazonbot",
  "YouBot",
  "Diffbot",
  "ImagesiftBot",
  "DataForSeoBot",
  "SemrushBot",
  "AhrefsBot",
  "MJ12bot",
  "DotBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/*/admin", "/*/auth/", "/*/profil", "/*/oblibene"],
      },
      ...AI_AND_SCRAPER_BOTS.map((userAgent) => ({ userAgent, disallow: "/" })),
    ],
    sitemap: "https://norsko-prace.cz/sitemap.xml",
  };
}
