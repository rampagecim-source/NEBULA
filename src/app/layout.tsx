import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NEBULA — Interactive Galaxy",
  description:
    "An interactive 3D journey through the Solar System: procedural planets, real-time nebulae and a galaxy of 88,000 stars.",
  applicationName: "NEBULA",
  keywords: [
    "nebula",
    "solar system",
    "3D galaxy",
    "three.js",
    "react three fiber",
    "webgl",
    "interactive",
  ],
  authors: [{ name: "NEBULA" }],
  openGraph: {
    title: "NEBULA — Interactive Galaxy",
    description:
      "Fly between eight procedurally textured planets, then zoom out into a spiral galaxy of 88,000 stars.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#04030b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
