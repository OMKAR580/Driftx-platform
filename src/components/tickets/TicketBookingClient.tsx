"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useTicketBooking } from "./useTicketBooking";
import { EventSelector } from "./EventSelector";
import { BookingForm } from "./BookingForm";
import { BookingSummary } from "./BookingSummary";
import { MockPassModal } from "./MockPassModal";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AttendeeData, BookingResponse } from "./useTicketBooking";
import type { DriftEvent } from "./ticketData";

type RazorpaySuccessResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayFailureResponse = {
  error?: {
    description?: string;
  };
};

type RazorpayCheckoutOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler(response: RazorpaySuccessResponse): Promise<void>;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  theme: { color: string };
  modal: { ondismiss(): void };
};

type RazorpayCheckout = {
  open(): void;
  on(event: "payment.failed", handler: (response: RazorpayFailureResponse) => void): void;
};

type RazorpayConstructor = new (options: RazorpayCheckoutOptions) => RazorpayCheckout;

type CreateOrderResponse = {
  razorpayOrderId: string;
  amount: number;
  currency: string;
  bookingId: string;
  keyId: string;
  pricingSummary: {
    eventName: string;
  };
  devMode?: boolean;
  error?: string;
};

type VerifyPaymentResponse = {
  success?: boolean;
  bookingRefId?: string;
  ticketToken?: string;
  successToken?: string;
  emailSent?: boolean;
  devMode?: boolean;
  error?: string;
};

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

let razorpayScriptPromise: Promise<RazorpayConstructor> | null = null;

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong";
}

function loadRazorpayCheckout() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Razorpay checkout is only available in the browser."));
  }

  if (window.Razorpay) {
    return Promise.resolve(window.Razorpay);
  }

  razorpayScriptPromise ??= new Promise<RazorpayConstructor>((resolve, reject) => {
    const existingScript = document.getElementById("razorpay-checkout-js");

    const handleLoad = () => {
      if (window.Razorpay) {
        resolve(window.Razorpay);
      } else {
        reject(new Error("Razorpay checkout did not initialize. Please refresh and try again."));
      }
    };

    const handleError = () => {
      razorpayScriptPromise = null;
      reject(new Error("Razorpay checkout could not load. Please check your connection and try again."));
    };

    if (existingScript) {
      existingScript.addEventListener("load", handleLoad, { once: true });
      existingScript.addEventListener("error", handleError, { once: true });
      return;
    }

    const script = document.createElement("script");
    script.id = "razorpay-checkout-js";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.addEventListener("load", handleLoad, { once: true });
    script.addEventListener("error", handleError, { once: true });
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
}

export function TicketBookingClient({ events }: { events: DriftEvent[] }) {
  const booking = useTicketBooking();
  const { state } = booking;
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const verifyPayment = async (
    orderData: CreateOrderResponse,
    paymentResponse: RazorpaySuccessResponse,
  ) => {
    const verifyRes = await fetch("/api/bookings/verify-payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        razorpay_order_id: paymentResponse.razorpay_order_id,
        razorpay_payment_id: paymentResponse.razorpay_payment_id,
        razorpay_signature: paymentResponse.razorpay_signature,
        bookingId: orderData.bookingId,
      }),
    });

    const verifyData = (await verifyRes.json()) as VerifyPaymentResponse;
    if (!verifyRes.ok) {
      throw new Error(verifyData.error || "Payment verification failed");
    }

    const confirmation: BookingResponse = {
      ...orderData,
      razorpayPaymentId: paymentResponse.razorpay_payment_id,
      bookingRefId: verifyData.bookingRefId,
      ticketToken: verifyData.ticketToken,
      successToken: verifyData.successToken,
      emailSent: verifyData.emailSent,
      status: "PAID",
    };
    
    if (verifyData.successToken) {
      router.push(`/payment/success?token=${verifyData.successToken}`);
    } else {
      booking.confirmBooking(confirmation);
    }
  };

  const handlePayment = async (attendeeData: AttendeeData) => {
    booking.setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/bookings/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: state.selectedEvent?.id,
          ticketTypeId: state.selectedTicketType?.id,
          zoneId: state.selectedZone?.id,
          quantity: state.quantity,
          attendee: attendeeData,
        }),
      });

      const orderData = (await response.json()) as CreateOrderResponse;

      if (!response.ok) {
        throw new Error(orderData.error || "Failed to create order");
      }

      if (orderData.devMode) {
        await verifyPayment(orderData, {
          razorpay_order_id: orderData.razorpayOrderId,
          razorpay_payment_id: `pay_demo_${Date.now()}`,
          razorpay_signature: "dev_checkout",
        });
        booking.setLoading(false);
        return;
      }

      const Razorpay = await loadRazorpayCheckout();
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "DriftX India",
        description: `Booking for ${orderData.pricingSummary.eventName}`,
        order_id: orderData.razorpayOrderId,
        handler: async function (response: RazorpaySuccessResponse) {
          booking.setLoading(true);
          try {
            await verifyPayment(orderData, response);
          } catch (err: unknown) {
            setError(getErrorMessage(err));
          } finally {
            booking.setLoading(false);
          }
        },
        prefill: {
          name: attendeeData.fullName,
          email: attendeeData.email,
          contact: attendeeData.phone,
        },
        theme: {
          color: "#14b8a6",
        },
        modal: {
          ondismiss: function() {
            booking.setLoading(false);
          }
        }
      };

      const rzp = new Razorpay(options);
      rzp.on('payment.failed', function (response: RazorpayFailureResponse) {
        setError(response.error?.description ?? "Payment failed. Please try again.");
        booking.setLoading(false);
      });
      booking.setLoading(false);
      rzp.open();

    } catch (err: unknown) {
      setError(getErrorMessage(err));
      booking.setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-24 relative overflow-hidden">
      <div className="absolute inset-0 z-0 opacity-40 mix-blend-screen pointer-events-none">
         <div className="absolute top-1/4 left-1/4 w-[800px] h-[800px] bg-[var(--accent)]/5 rounded-full blur-[120px]" />
         <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-[var(--accent-deep)]/10 rounded-full blur-[100px]" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="dx-hover-card mb-8 p-6 rounded-2xl border border-red-500/30 bg-red-500/5 backdrop-blur-xl text-center"
          >
            <div className="text-red-500 font-mono text-sm mb-4 uppercase tracking-widest">
              Payment Error: {error}
            </div>
            <div className="flex justify-center gap-4">
              <button 
                onClick={() => {
                  setError(null);
                  booking.resetBooking();
                }}
                className="px-6 py-2 rounded-full border border-[var(--stroke)] text-[var(--fg-1)] hover:text-[var(--fg-0)] hover:bg-[var(--glass)] transition-all text-xs font-bold uppercase tracking-wider"
              >
                Go Back
              </button>
              <button 
                onClick={() => {
                  setError(null);
                }}
                className="px-6 py-2 rounded-full bg-red-500 text-white hover:bg-red-600 transition-all text-xs font-bold uppercase tracking-wider"
              >
                Try Again
              </button>
            </div>
          </motion.div>
        )}

        {state.isLoading && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[rgba(0,0,0,0.72)] backdrop-blur-sm">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-[var(--accent)] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-white font-mono uppercase tracking-widest animate-pulse">Processing Payment...</p>
            </div>
          </div>
        )}
        <AnimatePresence mode="wait">
          {state.step === "select-event" && (
            <motion.div
              key="step-event"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <EventSelector events={events} onSelectEvent={booking.selectEvent} />
            </motion.div>
          )}

          {state.step === "checkout" && (
            <motion.div
              key="step-checkout"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="grid gap-8 lg:grid-cols-12"
            >
              <div className="space-y-6 lg:col-span-8">
                <BookingForm
                  onSubmit={handlePayment}
                  onBack={booking.resetBooking}
                />
              </div>

              <div className="lg:col-span-4">
                <BookingSummary state={state} onQuantityChange={booking.setQuantity} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {state.step === "confirmation" && (
          <MockPassModal 
            state={state} 
            onClose={() => {
               booking.resetBooking();
            }} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
