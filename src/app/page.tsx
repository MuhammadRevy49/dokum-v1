import type { Metadata } from "next";
import { LandingPageContent } from "@/components/landing/LandingPageContent";

export const metadata: Metadata = {
  title: {
    absolute: "Dokum - Platform Manajemen Dokumentasi",
  },
};

export default function RootPage() {
  return <LandingPageContent />;
}
