"use client";

import { useState } from "react";
import { DriftEvent, MOCK_TICKET_TYPES, MOCK_ZONES, TicketType, Zone } from "./ticketData";

export type BookingStep = "select-event" | "checkout" | "confirmation";

export interface AttendeeData {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  notes: string;
}

export interface BookingResponse {
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  amount?: number;
  currency?: string;
  bookingId?: string;
  bookingRefId?: string;
  ticketToken?: string;
  successToken?: string;
  emailSent?: boolean;
  status?: "PAID" | "PENDING" | "FAILED";
}

export interface BookingState {
  step: BookingStep;
  selectedEvent: DriftEvent | null;
  selectedZone: Zone | null;
  selectedTicketType: TicketType | null;
  quantity: number;
  attendeeData: AttendeeData | null;
  isLoading: boolean;
  bookingResponse: BookingResponse | null;
}

export function getTicketTypesForEvent(event: DriftEvent | null) {
  return event?.ticketTypes?.length ? event.ticketTypes : MOCK_TICKET_TYPES;
}

function getDefaultTicketType(event: DriftEvent | null) {
  return (
    [...getTicketTypesForEvent(event)]
      .filter((ticket) => ticket.availableQuantity > 0)
      .sort((a, b) => a.price - b.price)[0] ?? null
  );
}

function getDefaultZone() {
  return MOCK_ZONES.find((zone) => zone.isAvailable) ?? null;
}

export function useTicketBooking() {
  const [state, setState] = useState<BookingState>({
    step: "select-event",
    selectedEvent: null,
    selectedZone: null,
    selectedTicketType: null,
    quantity: 1,
    attendeeData: null,
    isLoading: false,
    bookingResponse: null,
  });

  const selectEvent = (event: DriftEvent) => {
    setState((s) => ({
      ...s,
      selectedEvent: event,
      selectedZone: getDefaultZone(),
      selectedTicketType: getDefaultTicketType(event),
      quantity: 1,
      step: "checkout",
    }));
  };

  const selectTicketType = (ticketType: TicketType) => {
    setState((s) => ({ ...s, selectedTicketType: ticketType, quantity: 1 }));
  };

  const selectZone = (zone: Zone) => {
    setState((s) => ({ ...s, selectedZone: zone }));
  };

  const setQuantity = (quantity: number) => {
    setState((s) => ({ ...s, quantity: Math.max(1, Math.min(10, quantity)) }));
  };

  const resetBooking = () => {
    setState({
      step: "select-event",
      selectedEvent: null,
      selectedZone: null,
      selectedTicketType: null,
      quantity: 1,
      attendeeData: null,
      isLoading: false,
      bookingResponse: null,
    });
  };
  
  const setLoading = (isLoading: boolean) => setState((s) => ({ ...s, isLoading }));
  const setAttendeeData = (data: AttendeeData) => setState((s) => ({ ...s, attendeeData: data }));
  const setBookingResponse = (response: BookingResponse) => setState((s) => ({ ...s, bookingResponse: response }));

  const confirmBooking = (response: BookingResponse) => {
    setState((s) => ({ ...s, bookingResponse: response, step: "confirmation" }));
  };

  return {
    state,
    selectEvent,
    selectTicketType,
    selectZone,
    setQuantity,
    resetBooking,
    setLoading,
    setAttendeeData,
    setBookingResponse,
    confirmBooking,
  };
}
