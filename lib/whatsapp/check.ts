import "server-only";
import { hasWhatsApp } from "./client";

export const NOT_ON_WHATSAPP = "This number doesn't have WhatsApp. Check it, or use a number that has WhatsApp.";
export const CANT_CHECK =
  "We can't check WhatsApp numbers right now. Please try again in a few minutes, or contact your admin.";

/** Error message to show, or null when the number has WhatsApp. `phone` must be E.164. */
export async function whatsAppError(phone: string): Promise<string | null> {
  const r = await hasWhatsApp(phone);
  return r === "yes" ? null : r === "no" ? NOT_ON_WHATSAPP : CANT_CHECK;
}
