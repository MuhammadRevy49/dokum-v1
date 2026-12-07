import { Suspense } from "react";
import { EventDetailClient } from "@/components/events/EventDetailClient";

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
      fallback={
        <div className="py-16 text-center text-sm text-slate-500">
          Memuat galeri event...
        </div>
      }
    >
      <EventDetailLoader params={params} />
    </Suspense>
  );
}
