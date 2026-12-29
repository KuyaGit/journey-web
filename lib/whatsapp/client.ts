import "server-only";
import { existsSync } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import type { WASocket } from "baileys";
import QRCode from "qrcode";
import type { WhatsAppInfo, WhatsAppStatus } from "./types";

// Checks whether a phone number has WhatsApp, through a spare WhatsApp account linked like WhatsApp Web
// (scan a QR on /admin/whatsapp). Unofficial (Baileys): WhatsApp may ban the linked number, so use a spare
// one and keep lookups low. Never log phone numbers.
//
// One socket per server process. Fine for this single-instance container. The login is saved in
// WHATSAPP_AUTH_DIR, which must be a persistent volume in production or the QR must be rescanned after
// every deploy.

export type { WhatsAppInfo, WhatsAppStatus };
export type WhatsAppCheck = "yes" | "no" | "unavailable";

type State = {
  sock: WASocket | null;
  status: WhatsAppStatus;
  qr: string | null;
  account: string | null;
  starting: Promise<void> | null;
  cache: Map<string, { exists: boolean; at: number }>;
};

// Kept on globalThis so dev hot reloads don't open a second socket.
const g = globalThis as unknown as { __journeyWhatsApp?: State };
const state: State = (g.__journeyWhatsApp ??= {
  sock: null,
  status: "off",
  qr: null,
  account: null,
  starting: null,
  cache: new Map(),
});

const AUTH_DIR = process.env.WHATSAPP_AUTH_DIR || path.join(process.cwd(), ".data", "whatsapp-auth");
const CACHE_MS = 6 * 60 * 60 * 1000;
const LOOKUP_TIMEOUT_MS = 10_000;
const WAIT_FOR_OPEN_MS = 8_000;

/** True once a WhatsApp account has been linked (its login is saved on disk). */
export function isLinked(): boolean {
  return existsSync(path.join(AUTH_DIR, "creds.json"));
}

/** Opens the connection. With no saved login, this produces a QR to scan on /admin/whatsapp. */
export function startWhatsApp(): Promise<void> {
  if (state.sock) return Promise.resolve();
  state.starting ??= connect()
    .catch(() => {
      state.sock = null;
      state.status = "off";
      console.error("WhatsApp: couldn't connect");
    })
    .finally(() => {
      state.starting = null;
    });
  return state.starting;
}

async function connect() {
  const baileys = await import("baileys");
  const { default: makeWASocket, DisconnectReason, Browsers, fetchLatestBaileysVersion } = baileys;
  // Not a React hook, despite the name.
  const loadAuthState = baileys.useMultiFileAuthState;
  const { default: pino } = await import("pino");

  await mkdir(AUTH_DIR, { recursive: true });
  const { state: auth, saveCreds } = await loadAuthState(AUTH_DIR);
  // WhatsApp rejects outdated client versions; fall back to Baileys' built-in one if this lookup fails.
  const version = await fetchLatestBaileysVersion()
    .then((v) => v.version)
    .catch(() => undefined);

  state.status = "connecting";
  const sock = makeWASocket({
    auth,
    version,
    logger: pino({ level: "silent" }),
    browser: Browsers.ubuntu("Journey Admin"),
    markOnlineOnConnect: false,
    syncFullHistory: false,
    shouldSyncHistoryMessage: () => false,
  });
  state.sock = sock;

  sock.ev.on("creds.update", saveCreds);
  sock.ev.on("connection.update", async (u) => {
    if (u.qr) {
      state.qr = u.qr;
      state.status = "qr";
    }
    if (u.connection === "open") {
      state.status = "open";
      state.qr = null;
      state.account = sock.user?.id?.split(":")[0]?.split("@")[0] ?? null;
    }
    if (u.connection === "close") {
      const code = (u.lastDisconnect?.error as { output?: { statusCode?: number } } | undefined)?.output?.statusCode;
      const wasLinked = !!auth.creds.registered;
      state.sock = null;
      state.qr = null;
      state.account = null;

      if (code === DisconnectReason.loggedOut) {
        // Unlinked from the phone (or banned): forget the login. An admin has to scan a new QR.
        state.status = "off";
        state.cache.clear();
        await rm(AUTH_DIR, { recursive: true, force: true });
        console.error("WhatsApp: logged out, scan a new QR on /admin/whatsapp");
        return;
      }
      if (!wasLinked && code !== DisconnectReason.restartRequired) {
        // Nobody scanned the QR in time. Stop until an admin clicks "Link" again.
        state.status = "off";
        return;
      }
      state.status = "connecting";
      setTimeout(() => void startWhatsApp(), code === DisconnectReason.restartRequired ? 0 : 3_000);
    }
  });
}

async function waitForOpen(ms: number): Promise<boolean> {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    if (state.status === "open") return true;
    if (state.status === "off" || state.status === "qr") return false;
    await new Promise((r) => setTimeout(r, 250));
  }
  return state.status === "open";
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([p, new Promise<T>((_, reject) => setTimeout(() => reject(new Error("timeout")), ms))]);
}

/** `phone` must be E.164 (see normalizePhone). "unavailable" means we couldn't ask WhatsApp right now. */
export async function hasWhatsApp(phone: string): Promise<WhatsAppCheck> {
  const hit = state.cache.get(phone);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.exists ? "yes" : "no";

  if (state.status !== "open") {
    if (!isLinked()) return "unavailable";
    void startWhatsApp();
    if (!(await waitForOpen(WAIT_FOR_OPEN_MS))) return "unavailable";
  }

  const sock = state.sock;
  if (!sock) return "unavailable";
  try {
    const res = await withTimeout(sock.onWhatsApp(`${phone.slice(1)}@s.whatsapp.net`), LOOKUP_TIMEOUT_MS);
    if (!res) return "unavailable";
    const exists = res.some((r) => !!r.exists);
    state.cache.set(phone, { exists, at: Date.now() });
    return exists ? "yes" : "no";
  } catch {
    return "unavailable";
  }
}

export async function whatsAppInfo(): Promise<WhatsAppInfo> {
  return {
    status: state.status,
    qrDataUrl: state.qr ? await QRCode.toDataURL(state.qr, { margin: 1, width: 280 }) : null,
    account: state.account,
  };
}

/** Unlinks the account on WhatsApp's side and deletes the saved login. */
export async function logoutWhatsApp(): Promise<void> {
  const sock = state.sock;
  if (sock) await sock.logout().catch(() => undefined);
  sock?.end(undefined);
  state.sock = null;
  state.status = "off";
  state.qr = null;
  state.account = null;
  state.cache.clear();
  await rm(AUTH_DIR, { recursive: true, force: true });
}
