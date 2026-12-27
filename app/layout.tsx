import type React from "react";
import type { Metadata } from "next";
import { DM_Sans, Bricolage_Grotesque, JetBrains_Mono, Caveat } from "next/font/google";
import { CustomCursor } from "@/components/simple/custom-cursor";
import "./globals.css";

const inter = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-caveat",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const BASE_URL = "https://isnanramalia.vercel.app";

export const metadata: Metadata = {
  title: {
    default:
      "Isna Nur Amalia — QA Engineer, Manual Quality Assurance & Software Tester",
    template: "%s | Isna Nur Amalia",
  },
  description:
    "Isna Nur Amalia is a Quality Assurance (QA) practitioner & Software Tester based in Jakarta with experience in banking & wealth management, manual testing, STLC, UAT, test cases, and frontend development (React, Next.js).",
  keywords: [
    "Isna Nur Amalia",
    "Isna Amalia",
    "Quality Assurance",
    "Manual Quality Assurance",
    "QA Engineer Jakarta",
    "QA Tester Indonesia",
    "Software Tester",
    "Manual Testing",
    "QA Perbankan",
    "Banking QA Tester",
    "Wealth Management QA",
    "STLC",
    "UAT",
    "Exploratory Testing",
    "Test Cases",
    "Bug Reporting",
    "Test Planning",
    "Frontend Developer",
    "React Developer",
    "Next.js Developer",
    "TypeScript",
    "Jakarta",
    "Indonesia",
  ],
  authors: [{ name: "Isna Nur Amalia", url: BASE_URL }],
  creator: "Isna Nur Amalia",
  alternates: {
    canonical: BASE_URL,
  },
  metadataBase: new URL(BASE_URL),
  openGraph: {
    title:
      "Isna Nur Amalia — QA Engineer, Manual Quality Assurance & Software Tester",
    description:
      "Manual QA & Software Tester with banking & wealth management experience and frontend engineering roots (React, Next.js). Structured STLC, UAT, test cases & bug reporting.",
    url: BASE_URL,
    siteName: "Isna Nur Amalia — Portfolio",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Isna Nur Amalia | Quality Assurance & Frontend Developer",
    description:
      "Quality Assurance with frontend roots. Structured testing, clear bug reports, and a developer's intuition for why software breaks.",
    creator: "@isnanramalia",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${BASE_URL}/#person`,
      name: "Isna Nur Amalia",
      alternateName: "Isna Amalia",
      url: BASE_URL,
      image: `${BASE_URL}/isna/a.jpeg`,
      sameAs: [
        "https://github.com/isnanramalia",
        "https://linkedin.com/in/isnanramalia",
        "https://medium.com/@isnanramalia",
        "https://instagram.com/isnanramalia",
      ],
      jobTitle: "Quality Assurance & Frontend Developer",
      description:
        "Quality Assurance (QA) practitioner & Software Tester with hands-on banking & wealth management testing experience alongside React & Next.js frontend engineering.",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Jakarta",
        addressCountry: "ID",
      },
      worksFor: {
        "@type": "Organization",
        name: "BNI (via NTT DATA)",
      },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "Universitas Dian Nuswantoro",
      },
      email: "isnanuramalia13@gmail.com",
      knowsAbout: [
        "Quality Assurance",
        "Manual Quality Assurance",
        "Software Testing",
        "Banking Software Testing",
        "Wealth Management QA",
        "Manual Testing",
        "STLC",
        "UAT",
        "Exploratory Testing",
        "Test Planning",
        "Test Case Design",
        "Bug Reporting",
        "Frontend Development",
        "React",
        "Next.js",
        "TypeScript",
        "Laravel",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${BASE_URL}/#website`,
      url: BASE_URL,
      name: "Isna Nur Amalia — QA & Frontend Portfolio",
      publisher: { "@id": `${BASE_URL}/#person` },
      inLanguage: ["en", "id"],
    },
    {
      "@type": "ProfilePage",
      "@id": `${BASE_URL}/#profile`,
      url: BASE_URL,
      name: "Isna Nur Amalia — Quality Assurance & Frontend Developer",
      mainEntity: { "@id": `${BASE_URL}/#person` },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${inter.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} ${caveat.variable} font-sans selection:bg-neutral-900 selection:text-white`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <CustomCursor />
        {children}
      </body>
    </html>
  );
}
