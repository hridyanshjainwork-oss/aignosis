import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aignosis — Detect. Act. Thrive.",
  description:
    "AI diagnostics for early detection. Detect. Act. Thrive.",
};

export const viewport: Viewport = {
  themeColor: "#F4F6F6",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
