import { Resend } from "resend";
import { TicketPayload } from "./ticketVerification";
import { publicAppUrl } from "@/lib/env";
import { reportServerError } from "@/server/log";

let resend: Resend | null = null;

function getResend() {
  if (!process.env.RESEND_API_KEY) return null;
  resend ??= new Resend(process.env.RESEND_API_KEY);
  return resend;
}

export async function sendTicketEmail(payload: TicketPayload, token: string, email: string) {
  const client = getResend();
  if (!client) return false;

  try {
    const verificationUrl = `${publicAppUrl()}/verify-ticket?token=${token}`;
    
    await client.emails.send({
      from: process.env.EMAIL_FROM || "DriftX India <tickets@driftxindia.com>",
      to: email,
      subject: `DriftX Ticket Confirmed - ${payload.eventName}`,
      html: `
        <div style="font-family: monospace; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #0a0a0c; color: white;">
          <div style="background-color: var(--accent); padding: 10px; text-align: center;">
            <h1 style="margin: 0; font-size: 18px; letter-spacing: 2px;">OFFICIAL DRIFTX PASS</h1>
          </div>
          <div style="padding: 20px; border: 1px solid #333;">
            <h2 style="color: var(--accent);">${payload.eventName}</h2>
            <p><strong>Booking Ref:</strong> ${payload.bookingRef}</p>
            <p><strong>Attendee:</strong> ${payload.attendeeName}</p>
            <p><strong>Ticket:</strong> ${payload.ticketTypeName} (x${payload.quantity})</p>
            <p><strong>Zone:</strong> ${payload.zoneName}</p>
            <p><strong>Status:</strong> <span style="color: #22c55e;">PAID</span></p>
            
            <div style="margin-top: 30px; text-align: center;">
              <p>Show this verification link or your QR code at entry:</p>
              <a href="${verificationUrl}" style="background-color: var(--accent); color: white; padding: 12px 24px; text-decoration: none; font-weight: bold; border-radius: 4px; display: inline-block;">View Digital Pass</a>
            </div>
          </div>
        </div>
      `
    });
    return true;
  } catch (error) {
    reportServerError("Failed to send ticket email", error);
    return false;
  }
}
