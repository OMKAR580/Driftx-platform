import { NextResponse } from 'next/server';
import { prisma } from '@/server/db';
import { z } from 'zod';

const checkoutSchema = z.object({
  eventId: z.string().min(1),
  ticketTypeId: z.string().min(1),
  quantity: z.number().int().min(1).max(10),
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(10),
  college: z.string().optional(),
  city: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = checkoutSchema.parse(body);

    const event = await prisma.event.findUnique({
      where: { id: data.eventId, isActive: true },
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    const ticketType = await prisma.ticketType.findUnique({
      where: { id: data.ticketTypeId, eventId: event.id },
    });

    if (!ticketType) {
      return NextResponse.json({ error: 'Ticket type not found' }, { status: 404 });
    }

    if (ticketType.capacity > 0 && ticketType.sold + data.quantity > ticketType.capacity) {
      return NextResponse.json({ error: 'Not enough tickets available' }, { status: 400 });
    }

    const totalAmount = ticketType.price * data.quantity;
    
    // Create a transaction to ensure both booking and payment order are created
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create Payment Order
      const paymentOrder = await tx.paymentOrder.create({
        data: {
          purpose: `Tickets for ${event.title}`,
          amountPaise: totalAmount,
          customerName: data.name,
          customerEmail: data.email,
          customerPhone: data.phone,
          status: 'PENDING',
          // Note: In real Razorpay integration, we'd call Razorpay API here and save providerOrderId
        }
      });

      // Generate a unique booking ref
      const bookingRefId = `DX-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 1000)}`;

      // 2. Create Ticket Booking
      const booking = await tx.ticketBooking.create({
        data: {
          eventId: event.id,
          ticketTypeId: ticketType.id,
          userName: data.name,
          email: data.email,
          phone: data.phone,
          college: data.college,
          city: data.city,
          quantity: data.quantity,
          amount: totalAmount,
          bookingRefId,
          paymentOrderId: paymentOrder.id,
          bookingStatus: 'INITIATED',
          paymentStatus: 'PENDING'
        }
      });

      // 3. Create Attendees
      for (let i = 0; i < data.quantity; i++) {
        await tx.attendee.create({
          data: {
            bookingId: booking.id,
            name: i === 0 ? data.name : `Guest ${i} of ${data.name}`,
            email: i === 0 ? data.email : null,
            phone: i === 0 ? data.phone : null,
          }
        });
      }

      return { paymentOrderId: paymentOrder.id, bookingId: booking.id };
    });

    return NextResponse.json(result);

  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input data' }, { status: 400 });
    }
    console.error('Checkout error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
