import type { Metadata } from "next";
import { JetBrains_Mono, Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["500", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "BeasiswaUKT — Sistem Seleksi Beasiswa UKT (Fuzzy Sugeno Orde-0)",
  description:
    "Sistem Pendukung Keputusan Seleksi Beasiswa UKT menggunakan metode Fuzzy Sugeno Orde-0 berdasarkan IPK dan penghasilan orang tua.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${newsreader.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body className="min-h-screen bg-[#0b111c] font-sans text-[#f4f1ea]">
        {children}
      </body>
    </html>
  );
}
