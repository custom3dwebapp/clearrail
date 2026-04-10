import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ClearRail - Glass Railing Calculator",
  description: "Glass railing calculator for estimating and budgeting",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
