"use server";

import type { SaveState } from "@/app/admin/(panel)/leaders/actions";
import type { HumanChallenge } from "@/lib/human-check";
import { verifyInvite } from "@/lib/invites/token";
import { addPublicTag, issuePublicHumanCheck, submitPublicProfile } from "@/lib/leaders/public-registration";
import type { AddTagResult, TagKind } from "@/lib/leaders/tags";

const INVALID = "This invite link is no longer valid. Ask your admin for a new one.";
const EXPIRED = "This QR code has expired. Ask your admin for a new one.";

/** Issues the "I'm not a robot" puzzle. Only holders of a valid invite link can ask for one. */
export async function requestHumanCheck(token: string): Promise<HumanChallenge | null> {
  if ((await verifyInvite(token)).status !== "valid") return null;
  return issuePublicHumanCheck();
}

/**
 * Public action. The invite token is the only credential. The result is always a DRAFT (pending):
 * see submitPublicProfile. Never log the email, phone or token.
 */
export async function submitInvite(token: string, _prev: SaveState, formData: FormData): Promise<SaveState> {
  const claims = await verifyInvite(token);
  if (claims.status === "expired") return { errors: [EXPIRED] };
  if (claims.status === "invalid") return { errors: [INVALID] };

  // Older links are tied to one email, which the leader can't change. Open QR links take the typed email.
  return submitPublicProfile(formData, { lockedEmail: claims.email, thanksPath: "/leader-invite/thanks" });
}

/** "Add" on the public form: a DRAFT hobby/interest. See addPublicTag. */
export async function addInviteTag(token: string, kind: TagKind, name: string): Promise<AddTagResult> {
  const claims = await verifyInvite(token);
  if (claims.status === "expired") return { ok: false, error: EXPIRED };
  if (claims.status === "invalid") return { ok: false, error: INVALID };
  return addPublicTag(kind, name);
}
