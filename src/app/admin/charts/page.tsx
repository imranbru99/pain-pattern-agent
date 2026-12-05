import { Meter, PageHeader } from "@/components/bits";
import { BAND_LABEL, BANDS, bandForHour, formatAvg, tallyMarks } from "@/lib/bands";
import { isoDate, weekSpan, weekStartOf } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { formatHour } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Charts" };

export default async function ChartsPage() {
  await requirePermission("marks.read.all");
  const monday = weekStartOf(new Date());
  const { start, end } = weekSpan(monday);
  const [weekMarks, allMarks] = await Promise.all([
    prisma.mark.findMany({
      where: { loggedOn: { gte: start, lt: end } },
      include: { user: { select: { id: true, name: true } } },
    }),
    prisma.mark.findMany({ select: { clockHour: true, score: true } }),
  ]);
  const grouped = new Map<string, { name: string; marks: Array<{ score: number; clockHour: number }> }>();
  for (const mark of weekMarks) {
    const bucket = grouped.get(mark.userId) ?? { name: mark.user.name, marks: [] };
    bucket.marks.push({ score: mark.score, clockHour: mark.clockHour });
    grouped.set(mark.userId, bucket);
  }
  const hours = Array.from({ length: 24 }, (_, hour) => allMarks.filter((mark) => mark.clockHour === hour).length);
  const scores = Array.from({ length: 11 }, (_, score) => allMarks.filter((mark) => mark.score === score).length);
  const hourMax = Math.max(1, ...hours);
  const scoreMax = Math.max(1, ...scores);

  return (
    <article>
      <PageHeader
        kicker={`Week of ${isoDate(monday)}`}
        title="Averages by band, then the clock"
        lede="Bars use the same tally as HOUR_BAND. A blank band has no marks this week and cannot win."
      />
      {[...grouped.entries()].map(([id, group]) => {
        const tally = tallyMarks(group.marks);
        return (
          <section key={id}>
            <h2>
              {group.name}
              {tally.winningBand ? ` · ${BAND_LABEL[tally.winningBand]}` : ""}
            </h2>
            <div className="bars">
              {BANDS.map((band) => {
                const avg =
                  band === "morning"
                    ? tally.morningAvg
                    : band === "afternoon"
                      ? tally.afternoonAvg
                      : band === "evening"
                        ? tally.eveningAvg
                        : tally.nightAvg;
                return (
                  <Meter
                    key={band}
                    label={BAND_LABEL[band]}
                    value={avg ?? 0}
                    max={10}
                    note={avg == null ? "blank" : formatAvg(avg)}
                    win={tally.winningBand === band}
                  />
                );
              })}
            </div>
            <p className="muted small">{group.marks.length} marks this week. Counts sit behind the averages ({BANDS.map((band) => {
              const count = band === "morning" ? tally.morningCount : band === "afternoon" ? tally.afternoonCount : band === "evening" ? tally.eveningCount : tally.nightCount;
              return `${BAND_LABEL[band]} ${count}`;
            }).join(", ")}).</p>
          </section>
        );
      })}
      {!grouped.size ? <p>No marks fall in the current Monday week, so there is no band chart yet.</p> : null}
      <h2>Clock hours across the whole ledger</h2>
      <div className="bars">
        {hours.map((count, hour) => (
          <Meter key={hour} label={formatHour(hour)} value={count} max={hourMax} note={String(count)} win={bandForHour(hour) === "evening"} />
        ))}
      </div>
      <h2>Scores from 0 to 10</h2>
      <div className="bars">
        {scores.map((count, score) => (
          <Meter key={score} label={String(score)} value={count} max={scoreMax} note={String(count)} win={score >= 9} />
        ))}
      </div>
    </article>
  );
}
