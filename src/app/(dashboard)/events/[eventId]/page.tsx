import type { Metadata } from "next";
import { Suspense } from "react";
import { DokumLoading } from "@/components/common/DokumLoading";
import { EventDetailClient } from "@/components/events/EventDetailClient";

export const metadata: Metadata = {
  title: "Galeri & Upload",
};

async function EventDetailLoader({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  return <EventDetailClient eventId={eventId} />;
}

export default function EventDetailPage({
  params,
}: PageProps<"/events/[eventId]">) {
  return (
    <Suspense
      fallback={<DokumLoading label="Memuat galeri event..." />}
    >
      <EventDetailLoader params={params} />
    </Suspense>
  );
}
