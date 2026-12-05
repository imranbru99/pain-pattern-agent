import Link from "next/link";
import { BandPanel } from "@/components/band-panel";
import { PageHeader } from "@/components/bits";
import { PrintButton } from "@/components/print-button";
import { bandWhere } from "@/lib/access";
import { BAND_LABEL, isBandName } from "@/lib/bands";
import { isoDate, weekStartOf } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { bandEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Hour band" };

export default async function BandPage() {
  const user = await requireUser();
  const monday = weekStartOf(new Date());
  const enabled = await bandEnabled();
  const bands = await prisma.hourBand.findMany({
    where: bandWhere(user),
    include: { user: { select: { name: true, email: true } } },
    orderBy: [{ weekStart: "desc" }, { user: { name: "asc" } }],
    take: 40,
  });
  const current = bands.find((band) => band.userId === user.id && band.weekStart.getTime() === monday.getTime());
  return (
    <article>
      <PageHeader
        kicker={`Week of ${isoDate(monday)}`}
        title="The filed part of the day"
        lede="This page shows HOUR_BAND output. It is the band with the highest average, not a most-common place on the body."
      />
      {!enabled ? (
        <p className="flash">bandEnabled is off. A run now will skip and will not rewrite these rows.</p>
      ) : (
        <p className="muted">bandEnabled is on. Due jobs rewrite a week only when the queue runs.</p>
      )}
      <div className="row no-print">
        <PrintButton />
      </div>
      {current ? <BandPanel band={current} /> : <p>Your account has no filed band for this Monday week yet.</p>}
      <h2>Filed weeks</h2>
      {bands.length ? (
        <div className="table-wrap">
          <table>
            <caption>Hour bands you are allowed to see</caption>
            <thead>
              <tr>
                <th>Week</th>
                <th>Band</th>
                <th>Person</th>
                <th>Severe</th>
              </tr>
            </thead>
            <tbody>
              {bands.map((band) => (
                <tr key={band.id}>
                  <td>
                    <Link href={`/band/${band.id}`}>{formatDay(band.weekStart)}</Link>
                  </td>
                  <td className="win">{isBandName(band.winningBand) ? BAND_LABEL[band.winningBand] : band.winningBand}</td>
                  <td>{band.user.name}</td>
                  <td className="mono">{band.severeCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No hour band has been filed for the marks you can see.</p>
      )}
    </article>
  );
}
