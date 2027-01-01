import "server-only";
import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { SaveState } from "@/app/admin/(panel)/leaders/actions";
import { contactEmailExists, createLeader } from "@/lib/hygraph/leaders";
import { addTag } from "@/lib/hygraph/tags";
import { issueHumanCheck, verifyHumanCheck, type HumanChallenge } from "@/lib/human-check";
import { uploadFormImage } from "@/lib/leaders/image";
import { lifeGroupLeaderError } from "@/lib/leaders/life-group";
import { parseLeaderForm, slugify } from "@/lib/leaders/schema";
import type { AddTagResult, TagKind } from "@/lib/leaders/tags";
import { clientIp, createLimiter } from "@/lib/rate-limit";

/*
 * Shared core of the two public leader sign-up flows: the admin's 24h invite link/QR
 * (/leader-invite/[token]) and the always-open landing page link (/leader-register).
 * Callers check their own credential (the invite token, or none) before calling in.
 *
 * Both flows share these limiters on purpose, so the open page can't be used to get around them.
 * They count every attempt per IP, not only failures. Many leaders often share one church Wi-Fi
 * (one IP), so the limits are generous. The puzzle, the honeypot, the one-profile-per-email rule
 * and admin approval still stop abuse.
 */
const limiter = createLimiter({ max: 40, windowMs: 60 * 60 * 1000 });
const challengeLimiter = createLimiter({ max: 120, windowMs: 60 * 60 * 1000 });
// New hobbies/interests typed on the public form, per IP.
const tagLimiter = createLimiter({ max: 30, windowMs: 60 * 60 * 1000 });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Issues the "I'm not a robot" puzzle, rate limited per IP. */
export async function issuePublicHumanCheck(): Promise<HumanChallenge | null> {
  const ip = clientIp(await headers());
  if (challengeLimiter.isBlocked(ip)) return null;
  challengeLimiter.fail(ip);
  return issueHumanCheck();
}

/**
 * Saves a public leader profile. The result is always a DRAFT (pending): nothing reaches the app
 * until an admin approves it. This must NEVER call publishLeader. Never log the email, phone or token.
 *
 * `lockedEmail` is set only for older invite links that were issued for one email.
 */
export async function submitPublicProfile(
  formData: FormData,
  { lockedEmail, thanksPath }: { lockedEmail?: string; thanksPath: string },
): Promise<SaveState> {
  const ip = clientIp(await headers());
  if (limiter.isBlocked(ip)) return { errors: ["Too many attempts. Please try again later."] };
  limiter.fail(ip);

  // Honeypot: bots fill the hidden field. Pretend it worked.
  if (String(formData.get("website") ?? "").trim()) redirect(thanksPath);

  // Enforced here, not just by the disabled button: a script can post the form directly.
  if (!(await verifyHumanCheck(String(formData.get("hc") ?? ""), String(formData.get("hs") ?? "")))) {
    return { errors: ["Please confirm you're not a robot, then try again."] };
  }

  // A locked email can't be changed by the leader. Otherwise take the email they typed. Either way
  // they can't choose their slug or active state.
  const email = (lockedEmail ?? String(formData.get("email") ?? "")).trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return { errors: ["Enter a valid email address."] };
  formData.set("email", email);
  formData.delete("slug");

  // Gender and life stage are required by parseLeaderForm, which also sets who the leader serves.
  const parsed = parseLeaderForm(formData);
  if (!parsed.ok) return { errors: parsed.errors };

  try {
    // One profile per email: once a leader exists for this email (pending or live), it can't be sent again.
    if (await contactEmailExists(email)) {
      return {
        errors: [
          lockedEmail
            ? "This invite was already used. Ask your admin for a new one if you need to change something."
            : "A profile with this email has already been sent. Ask your admin if you need to change something.",
        ],
      };
    }

    const lglError = await lifeGroupLeaderError(parsed.value, null);
    if (lglError) return { errors: [lglError] };

    const { imageId, error } = await uploadFormImage(formData);
    if (error) return { errors: [error] };
    if (!imageId) return { errors: ["Please add a profile photo."] };

    const value = { ...parsed.value, isActive: true, memberCount: null };
    try {
      await createLeader(value, imageId);
    } catch (e) {
      // Slug is unique. Retry once with a short suffix if another leader has the same name.
      if (!(e instanceof Error) || !/unique/i.test(e.message)) throw e;
      await createLeader(
        { ...value, slug: `${slugify(value.name)}-${randomBytes(2).toString("hex")}` },
        imageId,
      );
    }
  } catch {
    // Don't echo Hygraph's message to the public: it can contain field values.
    return { errors: ["Something went wrong sending your profile. Please try again."] };
  }

  redirect(thanksPath);
}

/**
 * "Add" on the public form: saves a new hobby/interest to Hygraph as a DRAFT only. It shows in everyone's
 * dropdown once an admin approves a leader who uses it (approveAction publishes it). Never publish here.
 */
export async function addPublicTag(kind: TagKind, name: string): Promise<AddTagResult> {
  if (kind !== "hobby" && kind !== "interest") return { ok: false, error: "Unknown list." };

  const ip = clientIp(await headers());
  if (tagLimiter.isBlocked(ip)) return { ok: false, error: "Too many new items. Please try again later." };
  tagLimiter.fail(ip);

  try {
    return { ok: true, name: await addTag(kind, String(name), { publish: false }) };
  } catch (e) {
    // addTag's own messages are safe to show; anything from Hygraph is not.
    const msg = e instanceof Error ? e.message : "";
    return {
      ok: false,
      error: /^(Type a name|Keep it under)/.test(msg) ? msg : "Couldn't add it. Please try again.",
    };
  }
}
