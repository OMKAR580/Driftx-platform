import { Metadata } from "next";

import { TicketBookingClient } from "@/components/tickets/TicketBookingClient";
import { getPublicEvents } from "@/server/publicData";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Events & Tickets | DriftX",
  description: "Book go-karting tickets and premium race passes for upcoming DriftX events in India.",
};

export default async function EventsPage() {
  const events = await getPublicEvents();

  return (
    <main className="dx-bg min-h-screen">
      <TicketBookingClient events={events} />
    </main>
  );
}
