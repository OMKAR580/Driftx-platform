import { verifyTicketToken } from "@/lib/ticketVerification";
import { XCircle, CheckCircle } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function VerifyTicketPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const payload = token ? await verifyTicketToken(token) : null;

  return (
    <div className="min-h-screen bg-[#0a0a0c] pt-32 pb-24 text-white relative overflow-hidden flex items-center justify-center">
      {/* Background elements */}
      <div className="absolute inset-0 z-0 opacity-40 mix-blend-screen pointer-events-none">
         <div className="absolute top-1/4 left-1/4 w-[800px] h-[800px] bg-[var(--accent)]/5 rounded-full blur-[120px]" />
         <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-[var(--accent-deep)]/10 rounded-full blur-[100px]" />
      </div>

      <div className="container max-w-md mx-auto px-4 relative z-10">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-mono font-bold tracking-normal uppercase">
            TICKET <span className="text-[var(--accent)]">VERIFICATION</span>
          </h1>
        </div>

        {payload ? (
          <div className="rounded-[24px] border border-green-500/30 bg-green-500/5 p-8 backdrop-blur-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-green-500 to-transparent"></div>
            
            <div className="flex flex-col items-center text-center mb-8">
              <CheckCircle className="w-16 h-16 text-green-500 mb-4" />
              <h2 className="text-2xl font-bold text-white mb-1">VALID TICKET</h2>
              <p className="text-green-500/80 text-sm tracking-widest uppercase font-mono">{payload.bookingRef}</p>
            </div>

            <div className="space-y-4 rounded-xl bg-black/40 p-5 border border-white/5">
              <div>
                <p className="text-white/50 text-xs uppercase tracking-wider mb-1">Event</p>
                <p className="font-bold text-lg text-[var(--accent)]">{payload.eventName}</p>
              </div>
              <div>
                <p className="text-white/50 text-xs uppercase tracking-wider mb-1">Attendee</p>
                <p className="font-bold text-white">{payload.attendeeName}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-white/50 text-xs uppercase tracking-wider mb-1">Ticket Type</p>
                  <p className="font-bold text-white">{payload.ticketTypeName}</p>
                </div>
                <div>
                  <p className="text-white/50 text-xs uppercase tracking-wider mb-1">Quantity</p>
                  <p className="font-bold text-white">x{payload.quantity}</p>
                </div>
              </div>
              <div>
                <p className="text-white/50 text-xs uppercase tracking-wider mb-1">Zone</p>
                <p className="font-bold text-white">{payload.zoneName}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-white/50 text-xs uppercase tracking-wider mb-1">Status</p>
                  <p className="font-bold text-green-500 tracking-widest uppercase">{payload.paymentStatus}</p>
                </div>
                <div>
                  <p className="text-white/50 text-xs uppercase tracking-wider mb-1">Issued</p>
                  <p className="text-white/70 text-sm">{new Date(payload.issuedAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
            
            <div className="mt-8 text-center">
              <Link href="/" className="text-white/50 hover:text-white text-sm transition-colors uppercase tracking-wider font-bold">
                Return to Home
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-[24px] border border-red-500/30 bg-red-500/5 p-8 backdrop-blur-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent"></div>
            
            <div className="flex flex-col items-center text-center">
              <XCircle className="w-16 h-16 text-red-500 mb-4" />
              <h2 className="text-2xl font-bold text-white mb-2">INVALID TICKET</h2>
              <p className="text-white/70 mb-8">This ticket token is missing, tampered, or expired. Please contact support if you believe this is an error.</p>
              
              <Link href="/" className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-sm font-bold uppercase tracking-wider text-white">
                Return to Home
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
