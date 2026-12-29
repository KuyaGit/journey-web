"use client";

import { useEffect, useState } from "react";
import { normalizePhone } from "@/lib/phone";
import type { PhoneCheckResult } from "@/lib/whatsapp/types";
import { Icon } from "./icons";
import { btnGhost, inputCls, labelCls } from "./ui";

/**
 * Required phone number that must have a WhatsApp account. It's checked when the field loses focus (or on
 * "Check"), and the parent keeps its submit button disabled until `onChange(true)`. The server checks again.
 * `verifiedPhone` is the number already saved for this leader: keeping it needs no new check.
 */
export function WhatsAppVerify({
  label,
  defaultValue,
  verifiedPhone,
  checkPhone,
  onChange,
}: {
  label: string;
  defaultValue: string;
  verifiedPhone: string | null;
  checkPhone: (phone: string) => Promise<PhoneCheckResult>;
  onChange: (verified: boolean) => void;
}) {
  const [phone, setPhone] = useState(defaultValue);
  const [okFor, setOkFor] = useState<string | null>(null);
  const [checking, setChecking] = useState<string | null>(null);
  const [error, setError] = useState<{ phone: string; message: string } | null>(null);

  const normalized = normalizePhone(phone);
  const verified = !!normalized && (normalized === verifiedPhone || normalized === okFor);
  const shownError = error && error.phone === normalized ? error.message : "";

  useEffect(() => {
    onChange(verified);
  }, [verified, onChange]);

  // On blur, a number that already failed isn't re-checked; "Try again" passes retry to force it.
  async function check(retry = false) {
    if (!normalized || verified || checking === normalized) return;
    if (!retry && error?.phone === normalized) return;
    setError(null);
    const target = normalized;
    setChecking(target);
    try {
      const res = await checkPhone(target);
      if (res.ok) setOkFor(res.phone);
      else setError({ phone: target, message: res.error });
    } catch {
      setError({ phone: target, message: "Couldn't check the number. Please try again." });
    } finally {
      setChecking(null);
    }
  }

  const isChecking = !!normalized && checking === normalized;

  return (
    <div>
      <label className={labelCls}>
        {label}
        <input
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          placeholder="0917 123 4567"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          onBlur={() => void check()}
          className={inputCls}
        />
      </label>

      <div className="mt-2 min-h-5 text-xs">
        {verified ? (
          <p className="flex items-center gap-1.5 font-medium text-[#4d6b54]">
            <Icon name="check" className="h-3.5 w-3.5" /> Has WhatsApp
          </p>
        ) : isChecking ? (
          <p className="text-muted">Checking WhatsApp…</p>
        ) : shownError ? (
          <div className="flex flex-wrap items-start justify-between gap-2">
            <p role="alert" className="flex min-w-0 flex-1 items-start gap-1.5 text-rose-deep">
              <Icon name="alert" className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {shownError}
            </p>
            <button
              type="button"
              onClick={() => void check(true)}
              className={`${btnGhost} px-3 py-1 text-xs`}
            >
              Try again
            </button>
          </div>
        ) : phone.trim() && !normalized ? (
          <p className="text-muted">Enter a valid number, e.g. 0917 123 4567 or +63 917 123 4567.</p>
        ) : normalized ? (
          <button type="button" onClick={() => void check()} className={`${btnGhost} px-3 py-1 text-xs`}>
            Check WhatsApp
          </button>
        ) : (
          <p className="text-muted">Must be a number that has WhatsApp.</p>
        )}
      </div>
    </div>
  );
}
