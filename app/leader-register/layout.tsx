import type { Metadata } from "next";
import { PublicLeaderShell } from "@/components/leader/public-shell";

export const metadata: Metadata = {
  title: "Register as a Life Group leader",
  robots: { index: false, follow: false },
};

// Always-open sign-up linked from the landing page.
export default function LeaderRegisterLayout({ children }: { children: React.ReactNode }) {
  return <PublicLeaderShell>{children}</PublicLeaderShell>;
}
