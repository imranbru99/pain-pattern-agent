import { notFound } from "next/navigation";
import { PageHeader } from "@/components/bits";
import { MarkForm } from "@/components/mark-form";
import { activePeople, canEditMark, canViewMark, canWriteAll } from "@/lib/access";
import { prisma } from "@/lib/db";
import { isoDate } from "@/lib/dates";
import { requireUser } from "@/server/session";

export const metadata = { title: "Edit mark" };

export default async function EditEntryPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const mark = await prisma.mark.findUnique({ where: { id } });
  if (!mark || !canViewMark(user, mark.userId)) notFound();
  if (!canEditMark(user, mark.userId)) notFound();
  const people = canWriteAll(user) ? await activePeople() : [];
  return (
    <article>
      <PageHeader kicker="Edit" title="Revise this mark" lede="Changing the day or the hour queues HOUR_BAND for the affected week." />
      <MarkForm
        surface="desk"
        people={people}
        canAssign={canWriteAll(user)}
        defaultDate={isoDate(new Date())}
        mark={{
          id: mark.id,
          userId: mark.userId,
          loggedOn: isoDate(mark.loggedOn),
          clockHour: mark.clockHour,
          score: mark.score,
          activity: mark.activity,
        }}
      />
    </article>
  );
}
