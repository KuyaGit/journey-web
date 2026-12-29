"use client";

import { useEffect, useState, useTransition } from "react";
import type { WhatsAppInfo } from "@/lib/whatsapp/types";
import { Icon } from "./icons";
import { Pill, btnDanger, btnPrimary, card } from "./ui";

const LABEL: Record<WhatsAppInfo["status"], string> = {
  open: "Connected",
  qr: "Waiting for scan",
  connecting: "Connecting…",
  off: "Not linked",
};

export function WhatsAppLink({
  initial,
  getInfo,
  link,
  unlink,
}: {
  initial: WhatsAppInfo;
  getInfo: () => Promise<WhatsAppInfo>;
  link: () => Promise<WhatsAppInfo>;
  unlink: () => Promise<WhatsAppInfo>;
}) {
  const [info, setInfo] = useState(initial);
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);

  // Poll while something is changing: the QR refreshes about every 20 seconds until it's scanned.
  useEffect(() => {
    if (info.status === "open" || info.status === "off") return;
    const t = setInterval(() => {
      getInfo().then(setInfo, () => undefined);
    }, 2500);
    return () => clearInterval(t);
  }, [info.status, getInfo]);

  const tone = info.status === "open" ? "sage" : info.status === "off" ? "muted" : "amber";

  return (
    <div className="space-y-6">
      <section className={`${card} p-5 sm:p-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-xl tracking-tight text-clay">Linked account</h2>
            <p className="mt-0.5 text-sm text-muted">
              {info.status === "open"
                ? `Checking numbers with +${info.account ?? "…"}.`
                : "No phone numbers can be saved until an account is linked."}
            </p>
          </div>
          <Pill tone={tone} dot>
            {LABEL[info.status]}
          </Pill>
        </div>

        {info.status === "qr" && info.qrDataUrl && (
          <div className="mt-6 flex flex-col items-center gap-5 sm:flex-row sm:items-start">
            {/* eslint-disable-next-line @next/next/no-img-element -- data URL QR, nothing to optimize */}
            <img
              src={info.qrDataUrl}
              alt="QR code to link WhatsApp"
              width={240}
              height={240}
              className="rounded-xl border border-sand bg-white p-2"
            />
            <ol className="list-decimal space-y-1.5 pl-5 text-sm text-clay">
              <li>Open WhatsApp on the spare phone.</li>
              <li>
                Go to <strong>Settings → Linked devices</strong> (on iPhone) or <strong>⋮ → Linked devices</strong>{" "}
                (on Android).
              </li>
              <li>
                Tap <strong>Link a device</strong> and scan this code.
              </li>
              <li>This page updates by itself once it&apos;s linked.</li>
            </ol>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-2">
          {info.status === "off" && (
            <button
              type="button"
              disabled={pending}
              onClick={() => startTransition(async () => setInfo(await link()))}
              className={btnPrimary}
            >
              <Icon name="qr" /> {pending ? "Starting…" : "Link WhatsApp"}
            </button>
          )}
          {info.status !== "off" &&
            (confirming ? (
              <>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    startTransition(async () => {
                      setInfo(await unlink());
                      setConfirming(false);
                    })
                  }
                  className={btnDanger}
                >
                  {pending ? "Unlinking…" : "Yes, unlink"}
                </button>
                <button type="button" onClick={() => setConfirming(false)} className="px-3 text-sm text-muted">
                  Cancel
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setConfirming(true)} className={btnDanger}>
                Unlink
              </button>
            ))}
        </div>
      </section>

      <section className="rounded-2xl border border-amber/30 bg-amber/10 p-4 text-sm text-clay">
        <p className="flex items-center gap-2 font-medium">
          <Icon name="alert" className="h-4 w-4" /> Use a spare number
        </p>
        <ul className="mt-1.5 list-disc space-y-1 pl-9 text-clay/80">
          <li>This isn&apos;t an official WhatsApp feature. WhatsApp may ban the linked number.</li>
          <li>The app only looks up whether a number has WhatsApp. It never sends messages.</li>
          <li>If the phone stays offline for about 14 days, WhatsApp unlinks it and you&apos;ll need to scan again.</li>
        </ul>
      </section>
    </div>
  );
}
