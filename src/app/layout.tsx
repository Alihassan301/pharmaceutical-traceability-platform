import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/common/providers";

export const metadata: Metadata = {
  title: "PharmaTrace | Pharmaceutical Traceability & Cold-Chain Monitoring",
  description: "Enterprise platform for pharmaceutical supply chain traceability, serialization, custody, and cold-chain monitoring.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0b2a4a",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
