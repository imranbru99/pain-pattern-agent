import { PageHeader } from "@/components/bits";
import { Disclaimer } from "@/components/disclaimer";
import { MarkForm } from "@/components/mark-form";
import { activePeople, canWriteAll } from "@/lib/access";
import { isoDate } from "@/lib/dates";
import { requireUser } from "@/server/session";

export const metadata = { title: "New mark" };

export default async function NewEntryPage() {
  const user = await requireUser();
  const people = canWriteAll(user) ? await activePeople() : [];
  return (
    <article>
      <PageHeader
        kicker="New mark"
        title="File a clock hour"
        lede="One score, one hour, one activity word. A 9 or a 10 stores the clinician line and nothing else."
      />
      <Disclaimer />
      <MarkForm surface="desk" people={people} canAssign={canWriteAll(user)} defaultDate={isoDate(new Date())} />
    </article>
  );
}
