import type { Metadata } from "next";
import { OfflineScreen } from "@/components/common/OfflineScreen";

export const metadata: Metadata = {
  title: "Tidak Ada Internet",
  description:
    "Koneksi internet Anda sedang terputus. Periksa jaringan Anda lalu coba lagi.",
};

export default function OfflinePage() {
  return <OfflineScreen />;
}
