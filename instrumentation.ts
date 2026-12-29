export async function register() {
  // Reconnect the linked WhatsApp account (used to check leaders' numbers) when the server starts.
  // Not awaited: the server shouldn't wait on WhatsApp before handling requests.
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { isLinked, startWhatsApp } = await import("@/lib/whatsapp/client");
  if (isLinked()) void startWhatsApp();
}
