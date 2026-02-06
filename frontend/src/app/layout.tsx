import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Web3Provider } from "@/providers/Web3Provider";
import { APP_CONFIG } from "@/lib/config";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Crowdfunding Platform - Risk-Free Web3 Crowdfunding",
  description: "Revolutionary crowdfunding where you always profit - get rewards if campaign succeeds, or contribution + bonus if it fails.",
  keywords: ["crowdfunding", "web3", "ethereum", "defi", "blockchain"],
  authors: [{ name: "Crowdfunding Platform" }],
  openGraph: {
    title: "Crowdfunding Platform",
    description: "Risk-free Web3 crowdfunding with guaranteed returns",
    type: "website",
    url: APP_CONFIG.url,
  },
  twitter: {
    card: "summary_large_image",
    title: "Crowdfunding Platform",
    description: "Risk-free Web3 crowdfunding with guaranteed returns",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} antialiased min-h-full bg-gray-50`}>
        <Web3Provider>
          {children}
        </Web3Provider>
      </body>
    </html>
  );
}
