// Server-side only. Payment provider contract (placeholder).
//
// When Manoj chooses a provider (Stripe / Razorpay / PayTabs / Telr /
// manual bank transfer), implement this interface in
// lib/payments/<provider>.ts and set PAYMENT_PROVIDER in Vercel.
// Nothing else changes: /api/payments already speaks this contract,
// orders/payments/entitlements tables already exist, and premium is
// granted by writing an entitlement + syncing users.role.
//
// Rules: never store card data; verify webhook signatures; webhook
// handling must be idempotent (webhook_events unique provider event id).

export interface CheckoutRequest {
  orderId: string;
  userId: string;
  userEmail: string;
  planCode: string;
  amountMinor: number;
  currency: string;
  successUrl: string;
  cancelUrl: string;
}

export interface CheckoutSession {
  providerOrderId: string;
  checkoutUrl: string;
}

export interface WebhookResult {
  providerEventId: string;
  eventType: string;
  /** Set when the event settles an order. */
  orderId?: string;
  outcome?: 'paid' | 'failed' | 'refunded';
  providerPaymentId?: string;
  method?: string;
}

export interface PaymentProvider {
  id: string; // 'stripe' | 'razorpay' | 'paytabs' | 'manual' …
  createCheckout(req: CheckoutRequest): Promise<CheckoutSession>;
  /** Verify signature and normalise; throw on invalid signature. */
  parseWebhook(request: Request, rawBody: string): Promise<WebhookResult>;
}

/** Null until a provider is implemented + PAYMENT_PROVIDER is set. */
export function activePaymentProvider(): PaymentProvider | null {
  return null;
}

export function paymentsConfigured(): boolean {
  return activePaymentProvider() !== null;
}
