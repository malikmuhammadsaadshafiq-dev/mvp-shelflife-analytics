import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ShelfLife Analytics",
  description: "FIFO inventory aging analysis and dead stock detection for small retailers",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}