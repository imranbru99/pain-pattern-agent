import { notFound } from "next/navigation";
import { PageHeader } from "@/components/bits";
import { MarkForm } from "@/components/mark-form";
import { activePeople } from "@/lib/access";
import { isoDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Edit mark" };

export default async function AdminEditEntryPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("marks.write.all");
  const { id } = await params;
  const mark = await prisma.mark.findUnique({ where: { id } });
  if (!mark) notFound();
  const people = await activePeople();
  return (
    <article>
      <PageHeader kicker="Edit" title="Revise a mark" />
      <MarkForm
        surface="admin"
        people={people}
        canAssign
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
