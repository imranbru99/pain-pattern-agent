import Link from "next/link";
import { BandPanel } from "@/components/band-panel";
import { PageHeader } from "@/components/bits";
import { Disclaimer } from "@/components/disclaimer";
import { MarkTable } from "@/components/mark-table";
import { markWhere } from "@/lib/access";
import { isoDate, weekSpan, weekStartOf } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { bandEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Ledger" };

export default async function DashboardPage() {
  const user = await requireUser();
  const monday = weekStartOf(new Date());
  const { start, end } = weekSpan(monday);
  const where = markWhere(user);
  const [ownBand, marks, severe, pending, enabled, unread] = await Promise.all([
    prisma.hourBand.findUnique({ where: { userId_weekStart: { userId: user.id, weekStart: monday } } }),
    prisma.mark.findMany({
      where: { AND: [where, { loggedOn: { gte: start, lt: end } }] },
      include: { user: { select: { name: true, email: true } } },
      orderBy: [{ loggedOn: "desc" }, { clockHour: "desc" }],
      take: 12,
    }),
    prisma.mark.count({ where: { AND: [where, { score: { gte: 9 } }] } }),
    prisma.job.count({ where: { type: "HOUR_BAND", status: "pending" } }),
    bandEnabled(),
    prisma.notification.count({ where: { userId: user.id, read: false } }),
  ]);
  return (
    <article>
      <PageHeader
        kicker={`Week of ${isoDate(monday)}`}
        title="The hour column for this week"
        lede="HOUR_BAND files the part of the day with the highest average. It does not file a body site and it does not file a diagnosis."
      />
      <Disclaimer />
      {!enabled ? (
        <p className="flash">
          bandEnabled is off. The next HOUR_BAND run will skip and will not rewrite a filed band.
        </p>
      ) : null}
      {ownBand ? <BandPanel band={ownBand} /> : <p>No hour band is filed for your account this week yet.</p>}
      <div className="stats">
        <div className="stat">
          <b>{marks.length}</b>
          Marks shown from this week
        </div>
        <div className="stat">
          <b>{severe}</b>
          Scores of 9 or 10 you can see
        </div>
        <div className="stat">
          <b>{pending}</b>
          HOUR_BAND jobs waiting
        </div>
        <div className="stat">
          <b>{unread}</b>
          Unread notices
        </div>
      </div>
      <div className="row" style={{ marginTop: "1rem" }}>
        <Link className="btn btn-copper" href="/entries/new">
          File a mark
        </Link>
        <Link className="btn btn-ghost" href="/band">
          Open the band
        </Link>
        <Link className="btn btn-ghost" href="/severe">
          Severe list
        </Link>
      </div>
      <h2>This week’s marks</h2>
      <MarkTable marks={marks} base="/entries" caption="Marks dated inside the current Monday week" />
    </article>
  );
}
