import type { Metadata } from "next";
import { Anek_Latin } from "next/font/google";
import { JsonLd, SITE } from "@/lib/seo";
import "./globals.css";

// Anek also exists for Devanagari and Gujarati, so all three languages will match.
const anek = Anek_Latin({ subsets: ["latin"], variable: "--font-anek", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.name, template: `%s | ${SITE.name}` },
  description: SITE.description,
  robots: SITE.live ? undefined : { index: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${anek.variable} h-full antialiased`}>
      <body className="min-h-full">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "EducationalOrganization",
            name: SITE.name,
            url: SITE.url,
            sameAs: SITE.social.map((s) => s.url),
          }}
        />
        {children}
      </body>
    </html>
  );
}
