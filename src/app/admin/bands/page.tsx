import Link from "next/link";
import { PageHeader } from "@/components/bits";
import { BAND_LABEL, formatAvg, isBandName } from "@/lib/bands";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Filed bands" };

export default async function AdminBandsPage() {
  await requirePermission("marks.read.all");
  const bands = await prisma.hourBand.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: [{ weekStart: "desc" }, { user: { name: "asc" } }],
  });
  return (
    <article>
      <PageHeader
        kicker="HOUR_BAND"
        title="Filed bands"
        lede="Each row is the part of the day with the highest average for that person and week."
      />
      {bands.length ? (
        <div className="table-wrap">
          <table>
            <caption>Hour bands on this install</caption>
            <thead>
              <tr>
                <th>Week</th>
                <th>Winner</th>
                <th>Evening</th>
                <th>Person</th>
                <th>Severe</th>
              </tr>
            </thead>
            <tbody>
              {bands.map((band) => (
                <tr key={band.id}>
                  <td>
                    <Link href={`/admin/bands/${band.id}`}>{formatDay(band.weekStart)}</Link>
                  </td>
                  <td>{isBandName(band.winningBand) ? BAND_LABEL[band.winningBand] : band.winningBand}</td>
                  <td className="mono">{formatAvg(band.eveningAvg)}</td>
                  <td>{band.user.name}</td>
                  <td className="mono">{band.severeCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No band has been filed. Run the queue after marks exist for a week.</p>
      )}
    </article>
  );
}
