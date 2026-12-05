import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader, Saved } from "@/components/bits";
import { canEditMark, canViewMark } from "@/lib/access";
import { bandForHour, BAND_HOURS, BAND_LABEL } from "@/lib/bands";
import { prisma } from "@/lib/db";
import { formatDay, formatHour, one } from "@/lib/format";
import { deleteMark } from "@/server/mark-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Mark" };

export default async function EntryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const mark = await prisma.mark.findUnique({ where: { id }, include: { user: true } });
  if (!mark || !canViewMark(user, mark.userId)) notFound();
  const band = bandForHour(mark.clockHour);
  const editable = canEditMark(user, mark.userId);
  return (
    <article>
      <PageHeader kicker={formatDay(mark.loggedOn)} title={`${formatHour(mark.clockHour)} · ${mark.activity}`} />
      <Saved
        saved={one(query.saved)}
        error={one(query.error)}
        text={{ confirm: "Confirm the removal before the mark is deleted." }}
      />
      <dl className="stack">
        <div>
          <dt className="kicker">Score</dt>
          <dd className="mono">{mark.score}</dd>
        </div>
        <div>
          <dt className="kicker">Band</dt>
          <dd>
            {BAND_LABEL[band]} · {BAND_HOURS[band]}
          </dd>
        </div>
        <div>
          <dt className="kicker">Person</dt>
          <dd>
            {mark.user.name} · {mark.user.email}
          </dd>
        </div>
        <div>
          <dt className="kicker">Clinician line</dt>
          <dd>{mark.clinicianNote || "None. Scores under 9 do not store one."}</dd>
        </div>
      </dl>
      <p className="muted">Hourmark does not prescribe pain medicine and does not name a diagnosis.</p>
      {editable ? (
        <>
          <div className="row">
            <Link className="btn btn-copper" href={`/entries/${mark.id}/edit`}>
              Edit
            </Link>
          </div>
          <form action={deleteMark} className="stack">
            <input type="hidden" name="id" value={mark.id} />
            <input type="hidden" name="surface" value="desk" />
            <label className="check">
              <input type="checkbox" name="confirm" />
              <span>Remove this mark and queue HOUR_BAND for its week.</span>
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
