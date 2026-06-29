import { notFound } from "next/navigation";

import { PaymentSimulationClient } from "./PaymentSimulationClient";

export default function PaymentSimulationPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return <PaymentSimulationClient />;
}