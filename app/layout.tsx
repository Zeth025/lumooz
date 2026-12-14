import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap"
});

export const metadata: Metadata = {
  title: "LumooZ — a calmer you",
  description: "Soft focus timer, ambient sound, and a Focus Buddy that grows with your streak.",
  applicationName: "LumooZ",
  metadataBase: new URL("https://lumooz.vercel.app"),
  openGraph: {
    title: "LumooZ — a calmer you",
    description: "Soft focus timer, ambient sound, and a Focus Buddy that grows with your streak.",
    images: [{ url: "/og.jpg", width: 1600, height: 900, alt: "LumooZ Focus Buddies" }]
  },
  twitter: {
    card: "summary_large_image",
    title: "LumooZ — a calmer you",
    description: "Soft focus timer, ambient sound, and a Focus Buddy that grows with your streak.",
    images: ["/og.jpg"]
  },
  appleWebApp: {
    capable: true,
    title: "LumooZ",
    statusBarStyle: "default"
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#DCC9FF"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${jakarta.variable} font-sans`}>{children}</body>
    </html>
  );
}
