import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@/components/Analytics";
import { site } from "@/data/site";
import { analyticsEndpointFor } from "@/lib/analytics";
import { homeTitle } from "@/lib/pageMetadata";
import "./globals.css";

const geistSans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: homeTitle,
  description: site.description,
};

const analyticsEndpoint = analyticsEndpointFor(site.analyticsEndpoint, process.env.NODE_ENV);

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        {children}
        {analyticsEndpoint && <Analytics endpoint={analyticsEndpoint} />}
      </body>
    </html>
  );
}
