import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Polyeats | Polynesian Food Marketplace",
  description:
    "Order island meals from local Polynesian cooks or start selling your own community favorites.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
