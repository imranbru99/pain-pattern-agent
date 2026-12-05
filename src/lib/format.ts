import { BAND_LABEL, CLINICIAN_LINE, formatAvg, NO_MEDICINE, winningAverage, type BandTally } from "@/lib/bands";
import { isoDate } from "@/lib/dates";

export function formatDay(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatHour(hour: number) {
  return `${String(hour).padStart(2, "0")}:00`;
}

export function formatStamp(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function bandDetail(email: string, weekStart: Date, tally: BandTally) {
  const when = isoDate(weekStart);
  if (!tally.winningBand) {
    return `Week of ${when} for ${email} has no band to file. ${NO_MEDICINE}`;
  }
  const label = BAND_LABEL[tally.winningBand];
  const winning = formatAvg(winningAverage(tally));
  const severe =
    tally.severeCount > 0
      ? ` ${tally.severeCount === 1 ? "One score is 9 or 10." : `${tally.severeCount} scores are 9 or 10.`} ${CLINICIAN_LINE}`
      : " No score reached 9.";
  return `Week of ${when} for ${email}: ${label} has the highest average (${winning}). Morning ${formatAvg(tally.morningAvg)} (${tally.morningCount}), afternoon ${formatAvg(tally.afternoonAvg)} (${tally.afternoonCount}), evening ${formatAvg(tally.eveningAvg)} (${tally.eveningCount}), night ${formatAvg(tally.nightAvg)} (${tally.nightCount}).${severe} ${NO_MEDICINE}`;
}

export function one(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}
