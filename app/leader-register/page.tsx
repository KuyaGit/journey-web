import { connection } from "next/server";
import { LeaderForm } from "@/components/admin/leader-form";
import { listLifeGroupLeaderOptions } from "@/lib/hygraph/leaders";
import { listTagOptions } from "@/lib/hygraph/tags";
import { addRegistrationTag, requestHumanCheck, submitRegistration } from "./actions";

export default async function LeaderRegisterPage() {
  // Always render per request so the Life Group leader and tag lists are current.
  await connection();
  const [lifeGroupLeaders, hobbyOptions, interestOptions] = await Promise.all([
    listLifeGroupLeaderOptions(),
    listTagOptions("hobby"),
    listTagOptions("interest"),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-deep">Life Group leader</p>
        <h1 className="mt-1 font-display text-3xl tracking-tight text-clay sm:text-4xl">Register as a leader</h1>
        <p className="mt-2 text-sm text-muted">
          Tell us about yourself and your group. This takes about 3 minutes. Your profile will be pending
          until an admin approves it, and nobody sees it before then.
        </p>
      </div>
      <LeaderForm
        variant="invite"
        action={submitRegistration}
        humanCheck={requestHumanCheck}
        lifeGroupLeaders={lifeGroupLeaders}
        hobbyOptions={hobbyOptions}
        interestOptions={interestOptions}
        addTag={addRegistrationTag}
      />
    </div>
  );
}
