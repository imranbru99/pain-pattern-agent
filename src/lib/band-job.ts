import { writeAudit } from "@/lib/audit";
import { BAND_LABEL, tallyMarks } from "@/lib/bands";
import { isoDate, parseDay, weekSpan } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { bandDetail } from "@/lib/format";
import { bandEnabled } from "@/lib/settings";

export function parseBandPayload(payload: string) {
  let parsed: { userId?: string; weekStart?: string };
  try {
    parsed = JSON.parse(payload) as { userId?: string; weekStart?: string };
  } catch {
    throw new Error("Job payload is not valid JSON.");
  }
  if (!parsed.userId || typeof parsed.userId !== "string") {
    throw new Error("Job payload is missing userId.");
  }
  const weekStart = parsed.weekStart ? parseDay(parsed.weekStart) : null;
  if (!weekStart) throw new Error("Job payload is missing a weekStart date.");
  if (weekStart.getDay() !== 1) throw new Error("weekStart must be a Monday.");
  return { userId: parsed.userId, weekStart };
}

export async function applyHourBand(userId: string, weekStart: Date, actorId: string | null) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("That account is no longer on the ledger.");

  const { start, end } = weekSpan(weekStart);
  const when = isoDate(start);

  if (!(await bandEnabled())) {
    const detail = `Skipped the week of ${when} for ${user.email} because bandEnabled is off. The hour band was not written or changed.`;
    await writeAudit(actorId, "band.skip", "HourBand", null, detail);
    return detail;
  }

  const marks = await prisma.mark.findMany({
    where: { userId, loggedOn: { gte: start, lt: end } },
    orderBy: [{ loggedOn: "asc" }, { clockHour: "asc" }],
  });

  const existing = await prisma.hourBand.findUnique({
    where: { userId_weekStart: { userId, weekStart: start } },
  });

  if (!marks.length) {
    if (existing) await prisma.hourBand.delete({ where: { id: existing.id } });
    const detail = `HOUR_BAND for ${user.email} on ${when} removed the band because the week has no marks.`;
    await writeAudit(actorId, "band.clear", "HourBand", existing?.id ?? null, detail);
    return detail;
  }

  const tally = tallyMarks(marks);
  if (!tally.winningBand) throw new Error("The week had marks but no band could be filed.");

  const detail = bandDetail(user.email, start, tally);
  const saved = await prisma.hourBand.upsert({
    where: { userId_weekStart: { userId, weekStart: start } },
    create: {
      userId,
      weekStart: start,
      winningBand: tally.winningBand,
      morningAvg: tally.morningAvg,
      afternoonAvg: tally.afternoonAvg,
      eveningAvg: tally.eveningAvg,
      nightAvg: tally.nightAvg,
      morningCount: tally.morningCount,
      afternoonCount: tally.afternoonCount,
      eveningCount: tally.eveningCount,
      nightCount: tally.nightCount,
      entryCount: tally.entryCount,
      severeCount: tally.severeCount,
      detail,
    },
    update: {
      winningBand: tally.winningBand,
      morningAvg: tally.morningAvg,
      afternoonAvg: tally.afternoonAvg,
      eveningAvg: tally.eveningAvg,
      nightAvg: tally.nightAvg,
      morningCount: tally.morningCount,
      afternoonCount: tally.afternoonCount,
      eveningCount: tally.eveningCount,
      nightCount: tally.nightCount,
      entryCount: tally.entryCount,
      severeCount: tally.severeCount,
      detail,
    },
  });

  await writeAudit(actorId, "band.write", "HourBand", saved.id, detail);

  const changed =
    !existing ||
    existing.winningBand !== tally.winningBand ||
    existing.morningAvg !== tally.morningAvg ||
    existing.afternoonAvg !== tally.afternoonAvg ||
    existing.eveningAvg !== tally.eveningAvg ||
    existing.nightAvg !== tally.nightAvg ||
    existing.severeCount !== tally.severeCount;

  if (changed && user.notifyOnBand && user.active) {
    await prisma.notification.create({
      data: {
        userId,
        title: `${BAND_LABEL[tally.winningBand]} filed for this week`,
        body: detail,
      },
    });
  }

  return detail;
}
