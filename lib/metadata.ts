import type { Metadata } from "next";

const siteName = "Matt Haitana";

/** Rendered by scripts/generate-brand-assets.mjs. */
const shareImage = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Matt Haitana, Senior Software Engineer in Melbourne, Australia",
};

interface PageMetadata {
  title: string;
  description: string;
  path: string;
}

/**
 * Next.js replaces nested metadata objects instead of merging them, so each page
 * has to supply its full share details or links to it fall back to the homepage's.
 */
export function shareMetadata({ title, description, path }: PageMetadata): Pick<Metadata, "openGraph" | "twitter" | "alternates"> {
  return {
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName, type: "website", locale: "en_AU", images: [shareImage] },
    twitter: { card: "summary_large_image", title, description, creator: "@mhaitana", images: [shareImage] },
  };
}

export function pageMetadata({ title, description, path }: PageMetadata): Metadata {
  return { title, description, ...shareMetadata({ title: `${title} | ${siteName}`, description, path }) };
}
