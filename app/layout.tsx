import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import { BUSINESS_CONFIG } from "@/lib/config/business";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BUSINESS_CONFIG.siteUrl),
  title: {
    default: `${BUSINESS_CONFIG.name} | Musical Instruments & Pro Audio in Lagos, Nigeria`,
    template: `%s | ${BUSINESS_CONFIG.name}`,
  },
  description:
    "Discover quality acoustic & electric guitars, drum sets, keyboards, digital pianos, microphones, studio gear, and PA systems at ISREALITES MUSICAL VENTURES, Alaba International Market, Ojo, Lagos, Nigeria.",
  keywords: [
    "Musical instruments in Lagos",
    "Musical instrument store in Nigeria",
    "Buy guitars in Nigeria",
    "Drum sets in Lagos",
    "Keyboard and piano dealers in Nigeria",
    "Studio equipment in Nigeria",
    "PA systems in Lagos",
    "Alaba International Market musical instruments",
    "ISREALITES MUSICAL VENTURES",
  ],
  openGraph: {
    type: "website",
    locale: "en_NG",
    siteName: BUSINESS_CONFIG.name,
    title: `${BUSINESS_CONFIG.name} | Musical Instruments & Pro Audio`,
    description:
      "Quality musical instruments, professional audio equipment, and accessories in Alaba International Market, Lagos, Nigeria.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${BUSINESS_CONFIG.name} | Musical Instruments & Pro Audio`,
    description:
      "Quality musical instruments, professional audio equipment, and accessories in Lagos, Nigeria.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <body className="min-h-screen bg-[#FAF8F5] text-[#161513] antialiased selection:bg-[#997447]/20 selection:text-[#161513]">
        {children}
      </body>
    </html>
  );
}
