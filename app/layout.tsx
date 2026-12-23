import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { Loader } from "@/components/layout/Loader";
import { IndexHud } from "@/components/play/IndexPoints";
import { Companion } from "@/components/play/Companion";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  weight: ["300", "400", "500", "600"],
});
const sans = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "COSMIDEX — Engineering what's next",
    template: "%s — COSMIDEX",
  },
  description: site.description,
  keywords: [
    "software engineering",
    "web development",
    "mobile app development",
    "AI solutions",
    "automation",
    "SaaS development",
    "UI/UX engineering",
    "technology partner",
  ],
  applicationName: "COSMIDEX",
  authors: [{ name: "COSMIDEX" }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: site.url,
    siteName: "COSMIDEX",
    title: "COSMIDEX — Engineering what's next",
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: "COSMIDEX — Engineering what's next",
    description: site.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#090B12",
  colorScheme: "dark light",
  width: "device-width",
  initialScale: 1,
};

// WebSite tells Google which name to show for the site in results; the
// alternate names cover the ways people are likely to type it.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      name: "COSMIDEX",
      alternateName: ["Cosmidex", "Cosmidex Studio", "cosmidexstudio"],
      url: `${site.url}/`,
      publisher: { "@id": `${site.url}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${site.url}/#organization`,
      name: "COSMIDEX",
      alternateName: "Cosmidex Studio",
      url: `${site.url}/`,
      email: site.email,
      description: site.description,
      slogan: site.tagline,
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Decide before first paint which mode to show and whether the intro loader should play. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('cosmidex:theme')==='light'){document.documentElement.dataset.theme='light'}}catch(e){}try{var k='cosmidex:intro';if(sessionStorage.getItem(k)==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('intro-done')}sessionStorage.setItem(k,'1')}catch(e){}`,
          }}
        />
      </head>
      <body className="relative">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <a
          href="#main"
          className="label-mono fixed left-4 top-4 z-[200] -translate-y-24 rounded-full bg-ink px-4 py-3 text-void transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>
        <Loader />
        <SmoothScroll />
        <Nav />
        {/* Clip sideways so floating pieces in the side margins can never widen the page */}
        <main id="main" className="overflow-x-clip">
          {children}
        </main>
        <Footer />
        <IndexHud />
        <Companion />
      </body>
    </html>
  );
}
