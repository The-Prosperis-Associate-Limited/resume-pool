import type { Metadata } from "next";
import { SITE_URL } from "./site";

export const SITE_NAME = "CVplace";
export const SITE_TITLE = "CVplace by Prosperis: hire from reviewed CVs";
export const SITE_DESCRIPTION =
  "Browse anonymised, reviewed CVs from Nigerian professionals for free. Subscribe to unlock full CVs and contact details, without posting a job.";
export const THEME_COLOR = "#0f766e";

interface PageMetadata {
  path: string;
  title: string;
  description: string;
  absoluteTitle?: boolean;
}

// Setting openGraph on a page replaces the root object, so the shared fields are repeated here.
export const pageMetadata = ({ path, title, description, absoluteTitle }: PageMetadata): Metadata => ({
  title: absoluteTitle ? { absolute: title } : title,
  description,
  alternates: { canonical: path },
  openGraph: {
    title: absoluteTitle ? title : `${title} · ${SITE_NAME}`,
    description,
    url: path,
    siteName: "CVplace by Prosperis",
    locale: "en_NG",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: absoluteTitle ? title : `${title} · ${SITE_NAME}`, description },
});

export const PRIVATE_METADATA: Metadata = { robots: { index: false, follow: false } };

export const SITE_JSON_LD = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: ["CVplace by Prosperis", "CV place"],
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/pool?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Prosperis Recruitment and Talent Solutions",
    url: SITE_URL,
    logo: `${SITE_URL}/icon-512.png`,
    brand: { "@type": "Brand", name: SITE_NAME },
    areaServed: { "@type": "Country", name: "Nigeria" },
  },
];
