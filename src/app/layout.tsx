import type { Metadata, Viewport } from "next";
import { Manrope, Playfair_Display } from "next/font/google";
import type { ReactNode } from "react";
import { Announcement } from "@/components/Announcement";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Motion } from "@/components/Motion";
import { CONTACT, SOCIAL } from "@/lib/site";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://smartvalue.biz"),
  title: { default: "Best Direct Selling Company in India - SmartValue Limited", template: "%s | SmartValue" },
  description: "SmartValue is one of the top direct selling companies in India, with health and wellness, personal care, agriculture, food, home care and education products.",
  openGraph: { type: "website", siteName: "SmartValue", locale: "en_IN", images: [{ url: "/images/hero/women-care.webp", width: 2560, height: 976 }] },
  twitter: { card: "summary_large_image", site: "@svpslindia" },
};
export const viewport: Viewport = { themeColor: "#faf7f0" };

const org = {
  "@context": "https://schema.org", "@type": "Organization", name: "SmartValue Limited", url: "https://smartvalue.biz",
  logo: "https://smartvalue.biz/images/smartvalue-logo.png", email: CONTACT.email, telephone: CONTACT.tollFree,
  address: { "@type": "PostalAddress", streetAddress: "M-17, Second Floor, Lajpat Nagar – II", addressLocality: "New Delhi", postalCode: "110024", addressCountry: "IN" },
  sameAs: SOCIAL.map((s) => s.href),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${manrope.variable} ${playfair.variable}`}>
      <body>
        <a href="#main" className="sr-only z-50 bg-forest px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
        <Header />
        <Announcement />
        <main id="main" tabIndex={-1} className="outline-none">{children}</main>
        <Footer />
        <Motion />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </body>
    </html>
  );
}
