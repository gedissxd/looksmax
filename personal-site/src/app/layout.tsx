import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Serif } from "next/font/google";
import { RevealObserver } from "@/components/RevealObserver";
import { site, siteUrl } from "@/data/site";
import "./globals.css";

// `subsets` only controls which font files are preloaded. Characters outside
// "latin" (e.g. ą, č, ė, š) still render: their files load on demand.
const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-display-serif",
});

const description = `${site.role}. ${site.pitch}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${site.name} · ${site.role}`, template: `%s · ${site.name}` },
  description,
  authors: [{ name: site.name, url: siteUrl }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title: site.name,
    description,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: site.name, description },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0f" },
    { media: "(prefers-color-scheme: light)", color: "#fafaf9" },
  ],
};

// Runs before first paint: applies the saved theme (or the OS preference) and
// marks JS as available so scroll-reveal styles can kick in.
const themeScript = `(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}d.dataset.theme=t}catch(e){d.dataset.theme='dark'}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={`${inter.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-svh overflow-x-clip">
        {children}
        <RevealObserver />
      </body>
    </html>
  );
}
