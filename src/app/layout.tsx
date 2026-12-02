import type { Metadata, Viewport } from "next";
import { Figtree, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// "Google Sans Flex" is not yet in next/font/google; Figtree is the closest
// geometric fallback. Swap here once available (see PLAN.md §0.3).
const sans = Figtree({ variable: "--font-body", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--font-mono-src", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Webjoy",
  description: "Jouw tweede brein als creator.",
  appleWebApp: { capable: true, title: "Webjoy", statusBarStyle: "default" },
  icons: { icon: "/pwa/192", apple: "/pwa/180" },
};

export const viewport: Viewport = { themeColor: "#F3EFEA", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="nl" className={`${sans.variable} ${mono.variable}`}>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
