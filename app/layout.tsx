import type { Metadata } from "next";
import { AppProvider } from "./_components/provider";
import { geistMono, jakarta } from "./_lib/fonts";
import { SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import "./globals.css";

export const metadata: Metadata = {
  title: "CVplace by Prosperis",
  description: "Hire from reviewed CVs without posting a job. Browse free, unlock the ones you want.",
  applicationName: "CVplace",
  metadataBase: new URL(SITE_URL),
  openGraph: { siteName: "CVplace by Prosperis", locale: "en_NG", type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn("h-full antialiased", jakarta.variable, geistMono.variable)}>
      <body className="bg-page flex min-h-full flex-col font-sans" suppressHydrationWarning>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
