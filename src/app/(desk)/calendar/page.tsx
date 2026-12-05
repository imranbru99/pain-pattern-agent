import Link from "next/link";
import { PageHeader } from "@/components/bits";
import { markWhere } from "@/lib/access";
import { bandForHour, BAND_LABEL } from "@/lib/bands";
import { isoDate, monthKey, monthStart, parseMonth, shiftMonth } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { formatHour, one } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Calendar" };

const HEADS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const requested = parseMonth(one(params.month));
  const today = monthStart(new Date());
  const month = requested && requested.getTime() <= today.getTime() ? requested : today;
  const next = shiftMonth(month, 1);
  const prev = shiftMonth(month, -1);
  const marks = await prisma.mark.findMany({
    where: {
      AND: [markWhere(user), { loggedOn: { gte: month, lt: next } }],
    },
    orderBy: [{ loggedOn: "asc" }, { clockHour: "asc" }],
  });
  const byDay = new Map<string, typeof marks>();
  for (const mark of marks) {
    const key = isoDate(mark.loggedOn);
    const list = byDay.get(key) ?? [];
    list.push(mark);
    byDay.set(key, list);
  }
  const lead = (month.getDay() + 6) % 7;
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: Array<{ day: number | null; key: string }> = [];
  for (let i = 0; i < lead; i += 1) cells.push({ day: null, key: `lead-${i}` });
  for (let day = 1; day <= days; day += 1) {
    const date = new Date(month.getFullYear(), month.getMonth(), day);
    cells.push({ day, key: isoDate(date) });
  }
  while (cells.length % 7 !== 0) cells.push({ day: null, key: `tail-${cells.length}` });
  const title = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(month);

  return (
    <article>
      <PageHeader kicker="Calendar" title={title} lede="Each day lists the clock hour, the score, and the activity word." />
      <div className="row">
        <Link className="btn btn-ghost" href={`/calendar?month=${monthKey(prev)}`}>
          Previous
        </Link>
        {next.getTime() <= today.getTime() ? (
          <Link className="btn btn-ghost" href={`/calendar?month=${monthKey(next)}`}>
            Next
          </Link>
        ) : (
          <span className="muted small">This is the current month.</span>
        )}
      </div>
      <div className="cal" role="grid" aria-label={title}>
        {HEADS.map((head) => (
          <div key={head} className="cal-head" role="columnheader">
            {head}
          </div>
        ))}
        {cells.map((cell) => (
          <div key={cell.key} className={cell.day ? "cal-day" : "cal-day cal-empty"} role="gridcell">
            {cell.day ? (
              <>
                <strong>{cell.day}</strong>
                {(byDay.get(cell.key) ?? []).map((mark) => (
                  <Link key={mark.id} className="cal-mark" href={`/entries/${mark.id}`}>
                    {formatHour(mark.clockHour)} · {mark.score} {mark.activity}
                    <span className="muted"> {BAND_LABEL[bandForHour(mark.clockHour)]}</span>
                  </Link>
                ))}
              </>
            ) : null}
          </div>
        ))}
      </div>
    </article>
  );
}
