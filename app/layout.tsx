import type { Metadata, Viewport } from "next";
import { Archivo, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { SkipNav } from "@/components/skip-nav";
import { Analytics } from "@vercel/analytics/react";
import { shareMetadata } from "@/lib/metadata";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const title = "Matt Haitana | Senior Software Engineer";
const description =
  "Senior Software Engineer in Melbourne, Australia. I build customer-facing web products, the APIs behind them and the pipelines that ship them.";

export const metadata: Metadata = {
  metadataBase: new URL("https://mhaitana.dev"),
  title: { default: title, template: "%s | Matt Haitana" },
  description,
  keywords: [
    "Matt Haitana",
    "Senior Software Engineer",
    "Frontend Developer",
    "React",
    "Node.js",
    "Melbourne",
    "TypeScript",
    "Next.js",
  ],
  authors: [{ name: "Matt Haitana", url: "https://github.com/mhaitana" }],
  creator: "Matt Haitana",
  ...shareMetadata({ title, description, path: "/" }),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  },
};

/** Matches the browser chrome to the page background in each theme. */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f4ee" },
    { media: "(prefers-color-scheme: dark)", color: "#101112" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-AU" suppressHydrationWarning className={`h-full antialiased ${archivo.variable} ${spaceGrotesk.variable}`}>
      <body className="min-h-full flex flex-col bg-background text-foreground" suppressHydrationWarning>
        <Providers>
          <SkipNav />
          <Navbar />
          <main id="main-content" tabIndex={-1} className="min-w-0 flex-1">
            {children}
          </main>
          <Footer />
          <Analytics />
        </Providers>
      </body>
    </html>
  );
}
