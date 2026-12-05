import type { HourBand } from "@prisma/client";
import { BAND_LABEL, BANDS, formatAvg, isBandName } from "@/lib/bands";
import { Meter } from "@/components/bits";

export function BandPanel({ band }: { band: HourBand }) {
  const winner = isBandName(band.winningBand) ? band.winningBand : null;
  const rows = [
    { key: "morning" as const, avg: band.morningAvg, count: band.morningCount },
    { key: "afternoon" as const, avg: band.afternoonAvg, count: band.afternoonCount },
    { key: "evening" as const, avg: band.eveningAvg, count: band.eveningCount },
    { key: "night" as const, avg: band.nightAvg, count: band.nightCount },
  ];
  return (
    <section className="card">
      <p className="kicker">Filed hour band</p>
      <h2>{winner ? BAND_LABEL[winner] : band.winningBand}</h2>
      <p>{band.detail}</p>
      <div className="bars">
        {rows.map((row) => (
          <Meter
            key={row.key}
            label={BAND_LABEL[row.key]}
            value={row.avg ?? 0}
            max={10}
            note={row.avg == null ? "blank" : `${formatAvg(row.avg)} · ${row.count}`}
            win={winner === row.key}
          />
        ))}
      </div>
      <p className="muted small">
        Bands with no marks stay blank and cannot win. Averages are the scores in that band divided by the count, rounded
        to two decimal places. {BANDS.join(", ")} is the tie order when averages and counts match.
      </p>
    </section>
  );
}
