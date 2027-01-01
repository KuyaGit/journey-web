"use server";

import type { SaveState } from "@/app/admin/(panel)/leaders/actions";
import type { HumanChallenge } from "@/lib/human-check";
import { addPublicTag, issuePublicHumanCheck, submitPublicProfile } from "@/lib/leaders/public-registration";
import type { AddTagResult, TagKind } from "@/lib/leaders/tags";

/*
 * The always-open sign-up linked from the landing page. There's no token: the robot puzzle, the
 * honeypot, the per-IP limits (shared with the invite link), one profile per email and admin
 * approval are the protections. Whatever is sent is only ever a DRAFT.
 */

export async function requestHumanCheck(): Promise<HumanChallenge | null> {
  return issuePublicHumanCheck();
}

export async function submitRegistration(_prev: SaveState, formData: FormData): Promise<SaveState> {
  return submitPublicProfile(formData, { thanksPath: "/leader-register/thanks" });
}

export async function addRegistrationTag(kind: TagKind, name: string): Promise<AddTagResult> {
  return addPublicTag(kind, name);
}
