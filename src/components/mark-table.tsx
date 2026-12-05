import Link from "next/link";
import type { Mark, User } from "@prisma/client";
import { bandForHour, BAND_LABEL } from "@/lib/bands";
import { formatDay, formatHour } from "@/lib/format";

export type MarkRow = Mark & { user: Pick<User, "name" | "email"> };

export function MarkTable({ marks, base, caption }: { marks: MarkRow[]; base: string; caption: string }) {
  if (!marks.length) {
    return <p>No marks match this view. A new line needs a score, a clock hour, and one activity word.</p>;
  }
  return (
    <div className="table-wrap">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th>Day</th>
            <th>Hour</th>
            <th>Score</th>
            <th>Activity</th>
            <th>Person</th>
          </tr>
        </thead>
        <tbody>
          {marks.map((mark) => {
            const band = BAND_LABEL[bandForHour(mark.clockHour)];
            return (
              <tr key={mark.id}>
                <td>
                  <Link href={`${base}/${mark.id}`}>{formatDay(mark.loggedOn)}</Link>
                </td>
                <td className="mono">
                  {formatHour(mark.clockHour)} <span className="muted">{band}</span>
                </td>
                <td className="mono">
                  {mark.score}
                  {mark.clinicianNote ? <span className="muted"> · clinician</span> : null}
                </td>
                <td>{mark.activity}</td>
                <td>{mark.user.name}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
