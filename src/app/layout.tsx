import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Dokum — Otomatisasi Dokumentasi Event Berbasis EXIF & Rundown",
  description:
    "Platform dokumentasi event lintas perangkat: pengelompokan otomatis berbasis timestamp EXIF DSLR/Mirrorless dan tombol Live On/Off kamera HP.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${jakarta.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8FAFC] font-sans text-[#0F172A]">
        {children}
      </body>
    </html>
  );
}
