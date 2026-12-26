// MODULE: notifications (planned) — outbox table ready; needs a sender.
export interface AppNotification {
  id: string;
  userId: string | null;
  channel: 'in-app' | 'email' | 'whatsapp' | 'push';
  kind: string; // welcome | result | certificate | payment …
  title: string;
  body: string | null;
  data: Record<string, unknown>;
  readAt: string | null;
  sentAt: string | null;
  createdAt: string;
}
