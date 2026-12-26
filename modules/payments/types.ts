// MODULE: payments (placeholder) — plans/orders/payments/entitlements.
// No provider is wired yet; these types are the contract a provider
// integration (Stripe / Razorpay / PayTabs / Telr / manual) must fulfil
// WITHOUT changing profile/exams/certificates. See docs/ARCHITECTURE.md.
export type BillingPeriod = 'once' | 'monthly' | 'yearly';
export type OrderStatus = 'pending' | 'paid' | 'failed' | 'cancelled' | 'refunded' | 'expired';
export type PaymentStatus = 'pending' | 'succeeded' | 'failed' | 'refunded' | 'partially_refunded';

export interface Plan {
  id: string;
  code: string; // free | premium-monthly | premium-yearly | …
  name: string;
  description: string | null;
  /** Integer minor units (fils/paise/cents). NULL = price not set yet. */
  amountMinor: number | null;
  currency: string; // ISO 4217, default AED
  billingPeriod: BillingPeriod;
  grantsRole: 'free' | 'premium' | 'admin' | null;
  isActive: boolean;
}

export interface Order {
  id: string;
  userId: string;
  planId: string | null;
  status: OrderStatus;
  amountMinor: number;
  currency: string;
  provider: string | null;
  createdAt: string;
  paidAt: string | null;
}

export interface Entitlement {
  id: string;
  userId: string;
  code: string; // 'premium' | 'exam:<id>' | 'course:<id>'
  source: 'admin' | 'payment' | 'coupon' | 'trial' | 'system';
  startsAt: string;
  expiresAt: string | null; // null = no expiry
  revokedAt: string | null;
}

export interface PaymentsStatus {
  configured: boolean; // a provider + active paid plan exist
  provider: string | null;
  plans: Plan[];
  entitlements: Entitlement[];
}
