import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader, Saved } from "@/components/bits";
import { bandForHour, BAND_HOURS, BAND_LABEL } from "@/lib/bands";
import { prisma } from "@/lib/db";
import { formatDay, formatHour, one } from "@/lib/format";
import { can } from "@/lib/permissions";
import { deleteMark } from "@/server/mark-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Mark" };

export default async function AdminEntryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("marks.read.all");
  const { id } = await params;
  const query = await searchParams;
  const mark = await prisma.mark.findUnique({ where: { id }, include: { user: true } });
  if (!mark) notFound();
  const band = bandForHour(mark.clockHour);
  return (
    <article>
      <PageHeader kicker={mark.user.email} title={`${formatDay(mark.loggedOn)} · ${formatHour(mark.clockHour)}`} />
      <Saved saved={one(query.saved)} error={one(query.error)} text={{ confirm: "Confirm the removal first." }} />
      <p>
        Score {mark.score}. {BAND_LABEL[band]} ({BAND_HOURS[band]}). Activity {mark.activity}.
      </p>
      <p>{mark.clinicianNote || "No clinician line is stored on this mark."}</p>
      <p className="muted">Hourmark does not prescribe pain medicine and does not name a diagnosis.</p>
      {can(actor, "marks.write.all") ? (
        <>
          <Link className="btn btn-copper" href={`/admin/entries/${mark.id}/edit`}>
            Edit
          </Link>
          <form action={deleteMark} className="stack">
            <input type="hidden" name="id" value={mark.id} />
            <input type="hidden" name="surface" value="admin" />
            <label className="check">
              <input type="checkbox" name="confirm" />
              <span>Remove this mark and queue its week.</span>
            </label>
            <button className="btn" type="submit">
              Remove mark
            </button>
          </form>
        </>
      ) : null}
    </article>
  );
}
