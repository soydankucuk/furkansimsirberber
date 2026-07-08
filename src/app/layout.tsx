import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#111111",
};

export const metadata: Metadata = {
  title: "Furkan Şimşir Berber — Premium Erkek Bakımı",
  description:
    "Hassasiyet gelenekle buluşuyor. Furkan Şimşir Berber'de randevunuzu online alın.",
  keywords: ["berber", "saç kesimi", "sakal tıraşı", "erkek bakımı", "randevu"],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "Furkan Şimşir",
    statusBarStyle: "black-translucent",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className={`${inter.variable} ${playfair.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
