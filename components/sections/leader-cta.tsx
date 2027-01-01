import Link from "next/link";
import { SectionWrapper } from "@/components/ui/section";

export function LeaderCta() {
  return (
    <SectionWrapper className="bg-white" id="lead">
      <div
        className="relative overflow-hidden rounded-3xl bg-cream px-6 py-12 text-center sm:px-12 sm:py-16"
        style={{ boxShadow: "0 4px 20px 0 rgba(59,42,32,0.06)" }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(91,139,176,0.18) 0%, transparent 70%)" }}
        />
        <div className="relative mx-auto max-w-xl">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-sky-brand">
            🌿 Grow · For Life Group leaders
          </p>
          <h2
            className="text-3xl font-semibold tracking-tight text-clay sm:text-4xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Lead a Life Group?
          </h2>
          <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-muted">
            Register as a leader so people using Journey can find your group and ask to join. It takes about
            3 minutes, and your profile only goes live after an admin approves it.
          </p>
          <Link
            href="/leader-register"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-clay px-6 py-3 text-sm font-semibold text-cream shadow-sm transition-colors hover:bg-clay/90"
          >
            Register as a leader
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </SectionWrapper>
  );
}
