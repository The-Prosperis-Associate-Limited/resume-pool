import type { Metadata, Viewport } from "next";
import { AppProvider } from "./_components/provider";
import { geistMono, jakarta } from "./_lib/fonts";
import { SITE_DESCRIPTION, SITE_JSON_LD, SITE_NAME, SITE_TITLE, THEME_COLOR } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "CVplace",
    "Prosperis",
    "CV database Nigeria",
    "hire in Nigeria",
    "recruitment Nigeria",
    "talent pool",
    "reviewed CVs",
    "candidates Lagos",
    "list your CV",
    "jobs Nigeria",
  ],
  authors: [{ name: "Prosperis Recruitment and Talent Solutions", url: SITE_URL }],
  creator: "Prosperis Recruitment and Talent Solutions",
  publisher: "Prosperis Recruitment and Talent Solutions",
  category: "recruitment",
  referrer: "origin-when-cross-origin",
  formatDetection: { email: false, address: false, telephone: false },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: "CVplace by Prosperis",
    locale: "en_NG",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
};

export const viewport: Viewport = { themeColor: THEME_COLOR };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn("h-full antialiased", jakarta.variable, geistMono.variable)}>
      <body className="bg-page flex min-h-full flex-col font-sans" suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_JSON_LD).replace(/</g, "\\u003c") }}
        />
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
