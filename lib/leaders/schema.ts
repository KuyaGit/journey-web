import { normalizePhone } from "@/lib/phone";

// Enum API IDs are case sensitive and shared with the mobile app. Do not rename.
export const GENDERS = ["male", "female", "lgbtqia"] as const;
export const LIFE_STAGES = [
  "anointedAdult",
  "anointedYoungAdult",
  "anointedYouth",
] as const;

export type Gender = (typeof GENDERS)[number];

/** A leader's own gender: Male or Female only. LGBT stays in GENDERS for members and for "Accepts LGBT". */
export const LEADER_GENDERS = ["male", "female"] as const satisfies readonly Gender[];
export type LifeStage = (typeof LIFE_STAGES)[number];

export const GENDER_LABELS: Record<Gender, string> = {
  male: "Male",
  female: "Female",
  lgbtqia: "LGBT",
};

export const LIFE_STAGE_LABELS: Record<LifeStage, string> = {
  anointedAdult: "Anointed Adult (50+)",
  anointedYoungAdult: "Anointed Young Adult (23–49)",
  anointedYouth: "Anointed Youth (22 and below)",
};

export const LIFE_STAGE_SHORT: Record<LifeStage, string> = {
  anointedAdult: "Adult",
  anointedYoungAdult: "Young Adult",
  anointedYouth: "Youth",
};

// LIFE_STAGES runs oldest -> youngest, so index - 1 is one stage older.

/** The next older stage (Youth -> Young Adult -> Adult), or null for Adult. */
export function olderStage(stage: LifeStage): LifeStage | null {
  return LIFE_STAGES[LIFE_STAGES.indexOf(stage) - 1] ?? null;
}

/** A leader that can be picked as someone's Life Group leader. Public data only. */
export type LifeGroupLeaderOption = {
  id: string;
  name: string;
  gender: Gender | null;
  lifeStages: LifeStage | null;
  imageUrl: string | null;
  /** Whether this leader already has an (approved) Life Group leader. Yes/no only: the form is public. */
  hasLifeGroupLeader: boolean;
};

/**
 * Who a leader can pick as their own Life Group leader: someone in their life stage or the next older
 * one (Young Adult -> Young Adult or Adult), of the same gender. Only Male and Female leaders lead a
 * Life Group, so LGBT leaders are never a choice. LGBT leaders themselves can pick a Male or Female leader.
 */
export function canBeLifeGroupLeader(
  candidate: LifeGroupLeaderOption,
  leader: { gender: Gender; lifeStage: LifeStage },
): boolean {
  if (candidate.gender !== "male" && candidate.gender !== "female") return false;
  if (!candidate.lifeStages) return false;
  if (candidate.lifeStages !== leader.lifeStage && candidate.lifeStages !== olderStage(leader.lifeStage)) {
    return false;
  }
  return leader.gender === "lgbtqia" || candidate.gender === leader.gender;
}

const FACEBOOK_HOST = /^(?:(?:www|m|web|mbasic)\.)?(?:facebook|fb)\.com$/;
// First path segments that are Facebook pages, not someone's profile.
const FACEBOOK_NON_PROFILE = new Set([
  "home.php",
  "login",
  "login.php",
  "groups",
  "pages",
  "events",
  "watch",
  "marketplace",
  "sharer",
  "help",
  "settings",
  "notifications",
  "messages",
  "friends",
  "search",
  "reel",
  "photo",
  "photo.php",
  "story.php",
  "permalink.php",
]);

/** True for an https link to a Facebook profile, e.g. facebook.com/name or facebook.com/profile.php?id=123. */
export function isFacebookProfileUrl(value: string): boolean {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== "https:" || !FACEBOOK_HOST.test(url.hostname.toLowerCase())) return false;
  const segments = url.pathname.split("/").filter(Boolean);
  const first = segments[0]?.toLowerCase();
  if (!first) return false;
  if (first === "profile.php") return /^\d+$/.test(url.searchParams.get("id") ?? "");
  // facebook.com/share/<code>/ is a "Share profile" link; /share/p|r|v|g/... are posts, reels, videos, groups.
  if (first === "share") return segments.length === 2 && /^[A-Za-z0-9]+$/.test(segments[1]);
  return !FACEBOOK_NON_PROFILE.has(first);
}

export type LeaderInput = {
  name: string;
  slug: string;
  shortBio: string;
  gender: Gender;
  /** Always `[gender]`: a leader serves their own gender. Set by the server, never posted. */
  supportedGenders: Gender[];
  lifeStages: LifeStage;
  /** Id of this leader's own Life Group leader, or "" for none. Checked against the rules in the save actions. */
  lifeGroupLeaderId: string;
  acceptsLgbt: boolean;
  isActive: boolean;
  facebookUrl: string;
  instagramUrl: string;
  twitterUrl: string;
  hobbies: string[];
  interests: string[];
  languages: string[];
  memberCount: number | null;
  email: string;
  phone: string;
};

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const list = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

const isLeaderGender = (v: string): v is Gender => (LEADER_GENDERS as readonly string[]).includes(v);
const isStage = (v: string): v is LifeStage => (LIFE_STAGES as readonly string[]).includes(v);

export type ParseResult =
  | { ok: true; value: LeaderInput }
  | { ok: false; errors: string[] };

export function parseLeaderForm(
  fd: FormData,
  { requireLifeGroupLeader = true }: { requireLifeGroupLeader?: boolean } = {},
): ParseResult {
  const errors: string[] = [];
  const name = String(fd.get("name") ?? "").trim();
  const slug = slugify(String(fd.get("slug") ?? "") || name);
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const genderRaw = String(fd.get("gender") ?? "");
  const stageRaw = String(fd.get("lifeStages") ?? "");
  const memberRaw = String(fd.get("memberCount") ?? "").trim();
  const lifeGroupLeaderId = String(fd.get("lifeGroupLeader") ?? "").trim();
  const phoneRaw = String(fd.get("phone") ?? "").trim();
  const phone = normalizePhone(phoneRaw);

  if (!name) errors.push("Name is required.");
  if (!slug) errors.push("Slug is required.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("A valid contact email is required.");
  if (!phoneRaw) errors.push("A WhatsApp phone number is required.");
  else if (!phone) errors.push("Enter a valid phone number, e.g. 0917 123 4567 or +63 917 123 4567.");
  if (!genderRaw) errors.push("Please choose a gender.");
  else if (!isLeaderGender(genderRaw)) errors.push("Please choose Male or Female.");
  if (!stageRaw) errors.push("Please choose your life stage.");
  else if (!isStage(stageRaw)) errors.push("Invalid life stage.");
  if (requireLifeGroupLeader && !lifeGroupLeaderId) errors.push("Please choose your Life Group leader.");

  const urls = {
    facebookUrl: String(fd.get("facebookUrl") ?? "").trim(),
    instagramUrl: String(fd.get("instagramUrl") ?? "").trim(),
    twitterUrl: String(fd.get("twitterUrl") ?? "").trim(),
  };
  if (!urls.facebookUrl) errors.push("A Facebook profile link is required.");
  else if (!isFacebookProfileUrl(urls.facebookUrl)) {
    errors.push("Enter a valid Facebook profile link, e.g. https://facebook.com/yourname.");
  }
  for (const k of ["instagramUrl", "twitterUrl"] as const) {
    if (urls[k] && !urls[k].startsWith("https://")) errors.push(`${k} must start with https://`);
  }

  let memberCount: number | null = null;
  if (memberRaw) {
    memberCount = Number(memberRaw);
    if (!Number.isInteger(memberCount) || memberCount < 0) {
      errors.push("Member count must be a non-negative integer.");
    }
  }

  if (errors.length) return { ok: false, errors };

  // Both are valid here: the checks above return early otherwise.
  const gender = genderRaw as Gender;

  return {
    ok: true,
    value: {
      name,
      slug,
      shortBio: String(fd.get("shortBio") ?? "").trim(),
      gender,
      // A leader serves their own gender. Any posted supportedGenders is ignored on purpose.
      supportedGenders: [gender],
      lifeStages: stageRaw as LifeStage,
      lifeGroupLeaderId,
      acceptsLgbt: fd.get("acceptsLgbt") === "on",
      isActive: fd.get("isActive") === "on",
      ...urls,
      hobbies: list(fd.get("hobbies")),
      interests: list(fd.get("interests")),
      languages: list(fd.get("languages")),
      memberCount,
      email,
      // Valid here: the check above returns early otherwise. Always stored as E.164.
      phone: phone as string,
    },
  };
}
