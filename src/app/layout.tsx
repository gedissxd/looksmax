import type { Metadata, Viewport } from "next";
import { Funnel_Display, Funnel_Sans } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { THEME_SCRIPT } from "@/lib/themeScript";
import "./globals.css";

const display = Funnel_Display({ variable: "--font-funnel-display", subsets: ["latin"] });
const body = Funnel_Sans({ variable: "--font-funnel-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Looksmax: your 30-day glow-up plan",
  applicationName: "Looksmax",
  appleWebApp: { capable: true, title: "Looksmax", statusBarStyle: "black-translucent" },
  description:
    "A personal, safe 30-day plan for skin, hair, body, grooming and style, with a daily checklist that tracks your progress.",
};

export const viewport: Viewport = {
  themeColor: "#060b20",
  colorScheme: "dark light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} h-full antialiased`}
      // The theme script may set data-theme before React loads.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-20 sm:px-6">{children}</main>
        <footer className="mx-auto w-full max-w-6xl border-t border-line px-4 pb-28 pt-8 text-sm text-muted sm:px-6 sm:pb-8">
          General advice only, not medical advice. See a doctor or dermatologist for anything painful,
          sudden or persistent.
        </footer>
      </body>
    </html>
  );
}
