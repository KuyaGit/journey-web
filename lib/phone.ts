// Shared by the client (to decide when a number needs a new code) and the server (to store it).

/**
 * Turns what a leader types into E.164 (`+639171234567`), or `null` when it isn't a phone number.
 * Local Philippine mobiles (`0917 123 4567`, `917 123 4567`) get +63. Other countries need a leading `+`.
 */
export function normalizePhone(raw: string | null | undefined): string | null {
  const s = String(raw ?? "").trim();
  if (!s) return null;
  // Only digits plus the usual separators; anything else (letters, extensions) is rejected.
  if (!/^\+?[\d\s\-().]+$/.test(s)) return null;
  const digits = s.replace(/\D/g, "");

  if (s.startsWith("+")) return /^[1-9]\d{7,14}$/.test(digits) ? `+${digits}` : null;
  if (s.startsWith("00")) return /^[1-9]\d{7,14}$/.test(digits.slice(2)) ? `+${digits.slice(2)}` : null;
  if (/^09\d{9}$/.test(digits)) return `+63${digits.slice(1)}`;
  if (/^9\d{9}$/.test(digits)) return `+63${digits}`;
  if (/^639\d{9}$/.test(digits)) return `+${digits}`;
  return null;
}

/** `https://wa.me/639171234567` for an E.164 number. */
export function whatsAppLink(phone: string): string | null {
  const e164 = normalizePhone(phone);
  return e164 ? `https://wa.me/${e164.slice(1)}` : null;
}
