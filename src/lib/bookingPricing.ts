import { prisma } from "@/server/db";
import { MOCK_EVENTS, MOCK_TICKET_TYPES, MOCK_ZONES } from "@/components/tickets/ticketData";
import { isProduction } from "@/lib/env";

export interface PricingResult {
  eventId: string;
  eventName: string;
  ticketTypeId: string;
  ticketTypeName: string;
  zoneId: string;
  zoneName: string;
  quantity: number;
  basePrice: number;
  multiplier: number;
  totalAmountPaise: number;
}

export function calculateMockBookingPrice(
  eventId: string,
  ticketTypeId: string,
  zoneId: string,
  quantity: number
): PricingResult | null {
  const event = MOCK_EVENTS.find((e) => e.id === eventId);
  const ticketType = MOCK_TICKET_TYPES.find((ticket) => ticket.id === ticketTypeId);
  const zone = MOCK_ZONES.find((item) => item.id === zoneId);

  if (!event || !ticketType || !zone || !zone.isAvailable) return null;

  const quantityValid = Math.max(1, Math.min(10, quantity));
  const unitPricePaise = Math.round(ticketType.price * 100 * zone.baseMultiplier);
  const subtotal = unitPricePaise * quantityValid;
  const platformFee = Math.round(subtotal * 0.05);

  return {
    eventId,
    eventName: event.name,
    ticketTypeId,
    ticketTypeName: ticketType.name,
    zoneId,
    zoneName: zone.name,
    quantity: quantityValid,
    basePrice: ticketType.price,
    multiplier: zone.baseMultiplier,
    totalAmountPaise: subtotal + platformFee,
  };
}

export async function calculateBookingPrice(
  eventId: string,
  ticketTypeId: string,
  zoneId: string,
  quantity: number
): Promise<PricingResult | null> {
  // Try to find in DB first

  let dbEvent = await prisma.event.findUnique({
    where: { id: eventId },
    include: { ticketTypes: true }
  });

  if (!dbEvent) {
    if (isProduction()) return null;

    // Local/test fallback: seed mock go-karting inventory for Razorpay test mode.
    const mockEvent = MOCK_EVENTS.find((e) => e.id === eventId);
    if (!mockEvent) return null;

    dbEvent = await prisma.event.upsert({
      where: { id: mockEvent.id },
      update: {},
      create: {
        id: mockEvent.id,
        title: mockEvent.name,
        slug: mockEvent.id,
        description: mockEvent.description,
        date: new Date(mockEvent.date),
        location: mockEvent.venue,
        isActive: true,
      },
      include: { ticketTypes: true }
    });

    if (dbEvent.ticketTypes.length === 0) {
      for (const mockTt of MOCK_TICKET_TYPES) {
        const ticketId = `${mockEvent.id}_${mockTt.id}`;
        const createdTt = await prisma.ticketType.upsert({
          where: { id: ticketId },
          update: {},
          create: {
            id: ticketId,
            eventId: mockEvent.id,
            name: mockTt.name,
            price: mockTt.price * 100, // save in paise
            capacity: mockTt.availableQuantity,
          }
        });
        dbEvent.ticketTypes.push(createdTt);
      }
    }
  }

  const eventName = dbEvent.title;
  if (!dbEvent.isActive) return null;

  const dbTicketType = dbEvent.ticketTypes.find(
    (tt) => tt.id === ticketTypeId || tt.id === `${eventId}_${ticketTypeId}`,
  );
  if (!dbTicketType) return null;
  
  const ticketTypeName = dbTicketType.name;
  const basePrice = dbTicketType.price;

  const zone = MOCK_ZONES.find((z) => z.id === zoneId);
  if (!zone || !zone.isAvailable) {
    return null;
  }

  const multiplier = zone.baseMultiplier;
  const quantityValid = Math.max(1, Math.min(10, quantity));
  
  // Amount calculation (always in paise from DB)
  const unitPricePaise = Math.round(basePrice * multiplier);
  
  const subtotal = unitPricePaise * quantityValid;
  const platformFee = Math.round(subtotal * 0.05);
  const totalAmountPaise = subtotal + platformFee;

  return {
    eventId,
    eventName,
    ticketTypeId: dbTicketType.id,
    ticketTypeName,
    zoneId,
    zoneName: zone.name,
    quantity: quantityValid,
    basePrice: Math.round(basePrice / 100),
    multiplier,
    totalAmountPaise,
  };
}
