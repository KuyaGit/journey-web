import { headers } from "next/headers";
import { requireAdmin } from "@/lib/auth/dal";
import { InviteForm } from "@/components/admin/invite-form";
import { PageHeader } from "@/components/admin/ui";

/** The always-open registration page on the public site (it's also served on the admin host). */
async function registerLink(): Promise<string> {
  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
  if (site) return `${site}/leader-register`;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}/leader-register`;
}

export default async function InvitesPage() {
  await requireAdmin();
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader
        eyebrow="Life Groups"
        title="Invite leaders"
        description="Generate a QR code or link any leader can use for 24 hours, or share the permanent registration link. Nothing goes live until you approve it."
      />
      <InviteForm registerLink={await registerLink()} />
    </div>
  );
}
