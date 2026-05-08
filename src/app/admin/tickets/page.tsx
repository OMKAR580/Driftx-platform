import React from 'react';
import { prisma } from '@/server/db';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';


export const dynamic = 'force-dynamic';


// Mock authentication check for admin route
// In a real app, use iron-session or next-auth to verify admin role
const isAdmin = true;

export default async function AdminTicketsPage() {
  await cookies();
  if (!isAdmin) {
    redirect('/admin/login');
  }


  const bookings = await prisma.ticketBooking.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      event: true,
      ticketType: true,
    }
  });

  return (
    <div className="min-h-screen pt-24 pb-12 dx-bg">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Ticket Bookings</h1>
            <p className="text-[var(--fg-1)]">Manage event registrations and payments</p>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--stroke)] bg-[#0a0a0a] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-[var(--fg-1)]">
              <thead className="bg-[rgba(255,255,255,0.02)] border-b border-[var(--stroke)] text-white uppercase text-xs">
                <tr>
                  <th className="px-6 py-4">Ref ID</th>
                  <th className="px-6 py-4">Attendee</th>
                  <th className="px-6 py-4">Event & Ticket</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Date</th>
                </tr>
              </thead>
              <tbody>
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">No bookings found.</td>
                  </tr>
                ) : (
                  bookings.map((booking) => (
                    <tr key={booking.id} className="border-b border-[var(--stroke)] hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                      <td className="px-6 py-4 font-medium text-white">{booking.bookingRefId}</td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-white">{booking.userName}</div>
                        <div className="text-xs">{booking.email}</div>
                        <div className="text-xs">{booking.phone}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-white">{booking.event.title}</div>
                        <div className="text-xs">{booking.quantity}x {booking.ticketType.name}</div>
                      </td>
                      <td className="px-6 py-4 font-bold text-white">₹{booking.amount / 100}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                          booking.paymentStatus === 'SUCCESS' ? 'bg-[#10b981]/20 text-[#10b981]' : 
                          booking.paymentStatus === 'FAILED' ? 'bg-[#e60000]/20 text-[#e60000]' : 
                          'bg-yellow-500/20 text-yellow-500'
                        }`}>
                          {booking.paymentStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {new Date(booking.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
