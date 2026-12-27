import type { Metadata } from "next";
import { Suspense } from "react";
import { EventRundownClient } from "@/components/events/EventRundownClient";

export const metadata: Metadata = {
  title: "Kontrol Rundown",
};

async function EventRundownLoader({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  return <EventRundownClient eventId={eventId} />;
}

export default function EventRundownPage({
  params,
}: PageProps<"/events/[eventId]/rundown">) {
  return (
    <Suspense
      fallback={
        <div className="py-16 text-center text-sm text-slate-500">
          Memuat pengaturan rundown...
        </div>
      }
    >
      <EventRundownLoader params={params} />
    </Suspense>
  );
}
