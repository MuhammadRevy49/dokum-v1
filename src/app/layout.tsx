import type { Metadata } from "next";
import { Suspense } from "react";
import { DM_Sans } from "next/font/google";
import { LoginTransitionProvider } from "@/components/auth/LoginTransitionProvider";
import { OfflineMonitor } from "@/components/common/OfflineMonitor";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    template: "Dokum - %s",
    default: "Dokum",
  },
  description:
    "Platform dokumentasi event lintas perangkat: pengelompokan otomatis berbasis timestamp EXIF DSLR/Mirrorless dan tombol Live On/Off kamera HP.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${dmSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background font-sans text-foreground transition-colors duration-200">
        <ThemeProvider>
          <Suspense fallback={null}>
            <OfflineMonitor />
          </Suspense>
          <LoginTransitionProvider>{children}</LoginTransitionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
