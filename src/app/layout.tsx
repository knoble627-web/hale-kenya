import type { Metadata, Viewport } from "next";
import { DM_Mono, Instrument_Serif, Inter_Tight } from "next/font/google";
import "./globals.css";

const sans = Inter_Tight({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "HALE — The Autumn Rail",
  description: "A clothing store on a hanging rail: drag the rail, take a piece off, turn it around, pick a size and add it to the bag. Built from the SmartDuke Studio prompt.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ebe7e0" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
