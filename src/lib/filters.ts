import type { Prisma } from "@prisma/client";
import { hoursForBand, isBandName } from "@/lib/bands";
import { addDays, parseDay } from "@/lib/dates";

export type MarkFilterInput = {
  from?: string;
  to?: string;
  hour?: string;
  band?: string;
  min?: string;
  activity?: string;
};

export function markQuery(scope: Prisma.MarkWhereInput, input: MarkFilterInput): Prisma.MarkWhereInput {
  const and: Prisma.MarkWhereInput[] = [scope];
  const from = input.from ? parseDay(input.from) : null;
  const to = input.to ? parseDay(input.to) : null;
  if (from || to) {
    and.push({
      loggedOn: {
        ...(from ? { gte: from } : {}),
        ...(to ? { lt: addDays(to, 1) } : {}),
      },
    });
  }
  if (input.hour && /^\d+$/.test(input.hour)) {
    const hour = Number(input.hour);
    if (hour >= 0 && hour <= 23) and.push({ clockHour: hour });
  }
  if (input.band && isBandName(input.band)) {
    and.push({ clockHour: { in: hoursForBand(input.band) } });
  }
  if (input.min && /^\d+$/.test(input.min)) {
    const min = Number(input.min);
    if (min >= 0 && min <= 10) and.push({ score: { gte: min } });
  }
  const activity = (input.activity || "").trim().toLowerCase().slice(0, 24);
  if (activity) and.push({ activity: { contains: activity } });
  return { AND: and };
}
