"use server";

import { requireAdmin } from "@/lib/auth/dal";
import { logoutWhatsApp, startWhatsApp, whatsAppInfo } from "@/lib/whatsapp/client";
import type { WhatsAppInfo } from "@/lib/whatsapp/types";

export async function getWhatsAppInfo(): Promise<WhatsAppInfo> {
  await requireAdmin();
  return whatsAppInfo();
}

/** Starts linking: a QR appears within a few seconds. */
export async function linkWhatsApp(): Promise<WhatsAppInfo> {
  await requireAdmin();
  void startWhatsApp();
  // Give WhatsApp a moment so the first poll usually already has the QR.
  await new Promise((r) => setTimeout(r, 1500));
  return whatsAppInfo();
}

export async function unlinkWhatsApp(): Promise<WhatsAppInfo> {
  await requireAdmin();
  await logoutWhatsApp();
  return whatsAppInfo();
}
