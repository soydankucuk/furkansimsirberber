import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Furkan Şimşir Admin",
  description: "Randevu yönetim paneli",
  // Prevent indexing — admin pages should not appear in search results
  robots: { index: false, follow: false },
  appleWebApp: {
    capable: true,
    title: "Furkan Şimşir Admin",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
