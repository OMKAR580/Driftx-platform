import { requiredEnv } from "@/lib/env";

type RazorpayOrderCreateInput = {
  amount: number;
  currency: string;
  receipt: string;
  notes?: Record<string, string>;
};

export type RazorpayOrder = {
  id: string;
  amount: number;
  currency: string;
  status?: string;
};

type RazorpayClient = {
  orders: {
    create(input: RazorpayOrderCreateInput): Promise<RazorpayOrder>;
    fetch(orderId: string): Promise<RazorpayOrder>;
  };
};

/**
 * Lazy-loaded Razorpay instance to prevent build-time SDK evaluation.
 */
export async function getRazorpayInstance(): Promise<RazorpayClient> {
  const key_id = requiredEnv("RAZORPAY_KEY_ID", process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID);
  const key_secret = requiredEnv("RAZORPAY_KEY_SECRET");
  const mod = await import("razorpay");
  const RazorpayConstructor = mod.default as unknown as new (options: {
    key_id: string;
    key_secret: string;
  }) => RazorpayClient;

  return new RazorpayConstructor({ key_id, key_secret });
}

export function getRazorpayPublicKeyId() {
  return requiredEnv("NEXT_PUBLIC_RAZORPAY_KEY_ID", process.env.RAZORPAY_KEY_ID);
}
