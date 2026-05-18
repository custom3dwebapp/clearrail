import type { Metadata } from "next";
import Script from "next/script";
import { ConvexAuthNextjsServerProvider } from "@convex-dev/auth/nextjs/server";
import { ConvexClientProvider } from "./ConvexClientProvider";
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
    <ConvexAuthNextjsServerProvider>
      <html lang="en">
        <body>
          <ConvexClientProvider>{children}</ConvexClientProvider>
          <Script
            id="lucky-orange"
            src="https://tools.luckyorange.com/core/lo.js?site-id=985e7680"
            strategy="afterInteractive"
          />
        </body>
      </html>
    </ConvexAuthNextjsServerProvider>
  );
}
