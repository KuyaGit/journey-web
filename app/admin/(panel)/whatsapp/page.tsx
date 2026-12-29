import { requireAdmin } from "@/lib/auth/dal";
import { PageHeader } from "@/components/admin/ui";
import { WhatsAppLink } from "@/components/admin/whatsapp-link";
import { whatsAppInfo } from "@/lib/whatsapp/client";
import { getWhatsAppInfo, linkWhatsApp, unlinkWhatsApp } from "./actions";

export default async function WhatsAppPage() {
  await requireAdmin();
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader
        eyebrow="Settings"
        title="WhatsApp check"
        description="Leader forms only accept phone numbers that have WhatsApp. To check them, link a spare WhatsApp account here, the same way you'd use WhatsApp Web."
      />
      <WhatsAppLink
        initial={await whatsAppInfo()}
        getInfo={getWhatsAppInfo}
        link={linkWhatsApp}
        unlink={unlinkWhatsApp}
      />
    </div>
  );
}
