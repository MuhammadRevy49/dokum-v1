import type { Metadata } from "next";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export const metadata: Metadata = {
  title: "Beranda",
};

export default function BerandaPage() {
  return <DashboardClient />;
}
