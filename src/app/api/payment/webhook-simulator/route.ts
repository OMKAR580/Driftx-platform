import { NextResponse } from 'next/server';
import { prisma } from '@/server/db';

export async function POST(req: Request) {
  try {
    const { orderId, status } = await req.json();

    if (!orderId || !status) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const paymentOrder = await prisma.paymentOrder.findUnique({
      where: { id: orderId }
    });

    if (!paymentOrder) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // This simulates a webhook event from a provider like Razorpay
    await prisma.$transaction(async (tx) => {
      // 1. Update Payment Order Status
      await tx.paymentOrder.update({
        where: { id: orderId },
        data: { status }
      });

      // 2. Create Payment Transaction Log
      await tx.paymentTransaction.create({
        data: {
          orderId,
          status,
          provider: 'SIMULATOR',
          providerPaymentId: `SIM_PAY_${Date.now()}`,
          verifiedAt: new Date()
        }
      });

      // 3. Update Ticket Booking Status
      const booking = await tx.ticketBooking.findFirst({
        where: { paymentOrderId: orderId }
      });

      if (booking) {
        await tx.ticketBooking.update({
          where: { id: booking.id },
          data: {
            paymentStatus: status,
            bookingStatus: status === 'SUCCESS' ? 'CONFIRMED' : 'CANCELLED'
          }
        });

        // 4. If success, increment sold count on ticket type
        if (status === 'SUCCESS') {
          await tx.ticketType.update({
            where: { id: booking.ticketTypeId },
            data: {
              sold: { increment: booking.quantity }
            }
          });
        }
      }
    });

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Webhook simulation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
