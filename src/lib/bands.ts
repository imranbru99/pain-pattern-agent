export const BANDS = ["morning", "afternoon", "evening", "night"] as const;
export type BandName = (typeof BANDS)[number];

export const CLINICIAN_LINE = "Contact your clinician.";
export const NO_MEDICINE =
  "Hourmark does not prescribe pain medicine and does not name a diagnosis.";

export const PRODUCT_DESCRIPTION =
  "Hourmark logs a score from 0 to 10, a clock hour, and one activity word. The HOUR_BAND job files which part of the day has the highest average this week: morning (5–11), afternoon (12–16), evening (17–21), or night (22–4). A score of 9 or 10 stores Contact your clinician. Hourmark does not prescribe pain medicine and does not name a diagnosis.";

export const BAND_LABEL: Record<BandName, string> = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
  night: "Night",
};

export const BAND_HOURS: Record<BandName, string> = {
  morning: "05:00–11:00",
  afternoon: "12:00–16:00",
  evening: "17:00–21:00",
  night: "22:00–04:00",
};

export function isBandName(value: string): value is BandName {
  return (BANDS as readonly string[]).includes(value);
}

export function hoursForBand(band: BandName): number[] {
  if (band === "morning") return [5, 6, 7, 8, 9, 10, 11];
  if (band === "afternoon") return [12, 13, 14, 15, 16];
  if (band === "evening") return [17, 18, 19, 20, 21];
  return [22, 23, 0, 1, 2, 3, 4];
}

export function bandForHour(hour: number): BandName {
  if (hour >= 5 && hour <= 11) return "morning";
  if (hour >= 12 && hour <= 16) return "afternoon";
  if (hour >= 17 && hour <= 21) return "evening";
  return "night";
}

export function average(scores: number[]): number | null {
  if (!scores.length) return null;
  const sum = scores.reduce((total, score) => total + score, 0);
  return Math.round((sum / scores.length) * 100) / 100;
}

export type BandTally = {
  morningAvg: number | null;
  afternoonAvg: number | null;
  eveningAvg: number | null;
  nightAvg: number | null;
  morningCount: number;
  afternoonCount: number;
  eveningCount: number;
  nightCount: number;
  winningBand: BandName | null;
  entryCount: number;
  severeCount: number;
};

export function tallyMarks(marks: Array<{ score: number; clockHour: number }>): BandTally {
  const buckets: Record<BandName, number[]> = {
    morning: [],
    afternoon: [],
    evening: [],
    night: [],
  };
  for (const mark of marks) {
    buckets[bandForHour(mark.clockHour)].push(mark.score);
  }

  const morningAvg = average(buckets.morning);
  const afternoonAvg = average(buckets.afternoon);
  const eveningAvg = average(buckets.evening);
  const nightAvg = average(buckets.night);
  const avgs: Record<BandName, number | null> = {
    morning: morningAvg,
    afternoon: afternoonAvg,
    evening: eveningAvg,
    night: nightAvg,
  };

  let winningBand: BandName | null = null;
  for (const band of BANDS) {
    const value = avgs[band];
    if (value == null) continue;
    if (!winningBand) {
      winningBand = band;
      continue;
    }
    const best = avgs[winningBand];
    if (best == null || value > best || (value === best && buckets[band].length > buckets[winningBand].length)) {
      winningBand = band;
    }
  }

  return {
    morningAvg,
    afternoonAvg,
    eveningAvg,
    nightAvg,
    morningCount: buckets.morning.length,
    afternoonCount: buckets.afternoon.length,
    eveningCount: buckets.evening.length,
    nightCount: buckets.night.length,
    winningBand,
    entryCount: marks.length,
    severeCount: marks.filter((mark) => mark.score >= 9).length,
  };
}

export function clinicianNote(score: number) {
  return score >= 9 ? CLINICIAN_LINE : "";
}

export function formatAvg(value: number | null) {
  if (value == null) return "—";
  return value.toFixed(2);
}

export function winningAverage(tally: BandTally) {
  if (tally.winningBand === "morning") return tally.morningAvg;
  if (tally.winningBand === "afternoon") return tally.afternoonAvg;
  if (tally.winningBand === "evening") return tally.eveningAvg;
  if (tally.winningBand === "night") return tally.nightAvg;
  return null;
}
