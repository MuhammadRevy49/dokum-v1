import type { Metadata } from "next";
import { EventsClient } from "@/components/events/EventsClient";

export const metadata: Metadata = {
  title: "Acara",
};

export default function EventsPage() {
  return <EventsClient />;
}
