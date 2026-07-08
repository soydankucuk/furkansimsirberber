import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Furkan Şimşir Yönetim",
  description: "Randevu yönetim paneli",
  appleWebApp: {
    capable: true,
    title: "Yönetim",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#111111",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function YonetimLayout({ children }: { children: ReactNode }) {
  return children;
}
