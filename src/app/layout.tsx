import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { MotionProvider } from "@/components/MotionProvider";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

const geist = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-geist-mono",
  display: "swap",
});

const THEME_INIT_SCRIPT = `(function(){try{var p=new URLSearchParams(window.location.search).get('theme');var t=(p==='dark'||p==='light')?p:localStorage.getItem('rdhgstwn-theme');if(t==='dark'){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';}else{document.documentElement.style.colorScheme='light';}}catch(e){}})();`;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0c" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL("https://webgis.rdhgstwn.my.id"),
  title: "Peta Wisata 3D & Jalur Trekking Gunung Bunder II | TNGHS",
  description:
    "WebGIS 3D interaktif sebaran 23 objek wisata, 27 penginapan, jalur trekking, dan zonasi kawasan Blok Gunung Bunder II, Taman Nasional Gunung Halimun Salak (Data KP 2023).",
  alternates: {
    canonical: "/",
  },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: "https://webgis.rdhgstwn.my.id/",
    siteName: "WebGIS TNGHS Gunung Bunder II",
    title: "Peta Wisata 3D & Jalur Trekking Gunung Bunder II | TNGHS",
    description:
      "WebGIS 3D interaktif sebaran objek wisata, penginapan, jalur trekking, dan zonasi Blok Gunung Bunder II, TNGHS (Data KP 2023).",
    images: [
      {
        url: "/assets/images/og-preview.jpg",
        width: 1200,
        height: 630,
        alt: "Tampilan WebGIS 3D Interaktif Blok Gunung Bunder II, Taman Nasional Gunung Halimun Salak",
      },
    ],
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: "Peta Wisata 3D & Jalur Trekking Gunung Bunder II | TNGHS",
    description:
      "WebGIS 3D interaktif sebaran objek wisata, penginapan, jalur trekking, dan zonasi Blok Gunung Bunder II, TNGHS.",
    images: ["/assets/images/og-preview.jpg"],
  },
};

const WEBGIS_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "WebGIS 3D Gunung Bunder II — TNGHS",
  url: "https://webgis.rdhgstwn.my.id",
  applicationCategory: "TravelApplication",
  operatingSystem: "All",
  inLanguage: ["id-ID", "en-US"],
  description:
    "Portal WebGIS 2D/3D interaktif sebaran 23 objek wisata, 27 penginapan, 15 titik jalur trekking, dan zonasi Blok Gunung Bunder II, Taman Nasional Gunung Halimun Salak.",
  author: {
    "@type": "Person",
    name: "Ridho Gustiawan",
    url: "https://rdhgstwn.my.id",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${bricolage.variable} ${geist.variable} ${geistMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(WEBGIS_JSON_LD) }}
        />
      </head>
      <body className="bg-bg text-ink antialiased">
        <ThemeProvider>
          <MotionProvider>{children}</MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
