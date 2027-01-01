import type { Metadata } from "next";
import { PublicLeaderShell } from "@/components/leader/public-shell";

export const metadata: Metadata = {
  title: "Leader profile",
  robots: { index: false, follow: false },
};

// Public, but private-by-link.
export default function LeaderInviteLayout({ children }: { children: React.ReactNode }) {
  return <PublicLeaderShell>{children}</PublicLeaderShell>;
}
