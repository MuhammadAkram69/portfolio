import type { Metadata, Viewport } from "next";
import { Noto_Sans, Source_Serif_4 } from "next/font/google";
import { Loader } from "@/components/loader";
import { loaderScript } from "@/components/loader-script";
import { SiteNav } from "@/components/site-nav";
import { nav, site, siteUrl } from "@/content/site";
import "./globals.css";

const sans = Noto_Sans({
  variable: "--font-noto-sans",
  subsets: ["latin"],
});

// Used for a few accent words only, so these are not preloaded.
const sansItalic = Noto_Sans({
  variable: "--font-noto-sans-italic",
  subsets: ["latin"],
  weight: "300",
  style: "italic",
  preload: false,
});

const serifItalic = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  weight: "300",
  style: "italic",
  preload: false,
});

const title = `${site.name} | ${site.role}`;

// The share image and icons are the image files next to this one.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description: site.description,
  authors: [{ name: site.name }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    locale: "en_US",
    title,
    description: site.description,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#050506" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${sans.variable} ${sansItalic.variable} ${serifItalic.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: loaderScript }} />
      </head>
      <body className="font-sans">
        <Loader />
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-foreground px-5 py-3 text-background focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          {nav.skipLink}
        </a>
        <SiteNav />
        {children}
      </body>
    </html>
  );
}
