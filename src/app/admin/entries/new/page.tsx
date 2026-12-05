import { PageHeader } from "@/components/bits";
import { MarkForm } from "@/components/mark-form";
import { activePeople } from "@/lib/access";
import { isoDate } from "@/lib/dates";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New mark" };

export default async function AdminNewEntryPage() {
  await requirePermission("marks.write.all");
  const people = await activePeople();
  return (
    <article>
      <PageHeader kicker="New mark" title="File a mark for an account" lede="The hour still chooses the band. A score of 9 or 10 still stores the clinician line." />
      <MarkForm surface="admin" people={people} canAssign defaultDate={isoDate(new Date())} />
    </article>
  );
}
