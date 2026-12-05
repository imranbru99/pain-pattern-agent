import Link from "next/link";
import { PageHeader } from "@/components/bits";
import { CLINICIAN_LINE } from "@/lib/bands";
import { markWhere } from "@/lib/access";
import { bandForHour, BAND_LABEL } from "@/lib/bands";
import { prisma } from "@/lib/db";
import { formatDay, formatHour } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Severe marks" };

export default async function SeverePage() {
  const user = await requireUser();
  const marks = await prisma.mark.findMany({
    where: { AND: [markWhere(user), { score: { gte: 9 } }] },
    include: { user: { select: { name: true, email: true } } },
    orderBy: [{ loggedOn: "desc" }, { clockHour: "desc" }],
  });
  return (
    <article>
      <PageHeader
        kicker="Scores of 9 and 10"
        title="The severe list"
        lede={`Each of these marks stores “${CLINICIAN_LINE}” Hourmark does not prescribe pain medicine and does not name a diagnosis.`}
      />
      {marks.length ? (
        <div className="table-wrap">
          <table>
            <caption>{marks.length} severe marks</caption>
            <thead>
              <tr>
                <th>Day</th>
                <th>Hour</th>
                <th>Score</th>
                <th>Activity</th>
                <th>Stored line</th>
              </tr>
            </thead>
            <tbody>
              {marks.map((mark) => (
                <tr key={mark.id}>
                  <td>
                    <Link href={`/entries/${mark.id}`}>{formatDay(mark.loggedOn)}</Link>
                  </td>
                  <td className="mono">
                    {formatHour(mark.clockHour)} {BAND_LABEL[bandForHour(mark.clockHour)]}
                  </td>
                  <td className="mono">{mark.score}</td>
                  <td>{mark.activity}</td>
                  <td>{mark.clinicianNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No score of 9 or 10 is on the marks you can see. The clinician line is stored only for those scores.</p>
      )}
    </article>
  );
}
