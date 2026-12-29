// Shared with client components, so no server-only imports here.
export type WhatsAppStatus = "off" | "connecting" | "qr" | "open";
export type WhatsAppInfo = { status: WhatsAppStatus; qrDataUrl: string | null; account: string | null };

export type PhoneCheckResult = { ok: true; phone: string } | { ok: false; error: string };
