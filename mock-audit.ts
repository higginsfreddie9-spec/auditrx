import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-plex-sans",
  weight: ["400", "500", "600"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-plex-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});

const SITE_URL = "https://auditrx.ai";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "AuditRx AI — Find Medical Bill Overcharges & Generate a Dispute Letter",
    template: "%s | AuditRx AI",
  },
  description:
    "Upload your medical bill and insurance EOB. AuditRx AI instantly finds CPT code errors, duplicate charges, and overcharges, then drafts a dispute letter you can send today.",
  keywords: [
    "how to dispute a medical bill",
    "medical bill EOB error checker",
    "surprise billing dispute letter generator",
    "medical billing errors",
    "CPT code checker",
  ],
  authors: [{ name: "AuditRx AI" }],
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "AuditRx AI",
    title: "AuditRx AI — Find Medical Bill Overcharges Instantly",
    description:
      "Upload your medical bill and EOB to instantly find overcharges and generate a legal dispute letter.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "AuditRx AI — Medical bill audit tool",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AuditRx AI — Find Medical Bill Overcharges Instantly",
    description:
      "Upload your medical bill and EOB to instantly find overcharges and generate a legal dispute letter.",
    images: ["/og-image.png"],
  },
  alternates: {
    canonical: SITE_URL,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "AuditRx AI",
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    description:
      "AuditRx AI analyzes medical bills against insurance EOBs to detect overcharges and CPT code errors, and generates dispute letters.",
    sameAs: [],
  };

  const webSiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "AuditRx AI",
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/resources?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <html lang="en" className={`${fraunces.variable} ${plexSans.variable} ${plexMono.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd) }}
        />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
