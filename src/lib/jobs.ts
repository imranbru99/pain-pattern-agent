import { isoDate, weekStartOf } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { applyHourBand, parseBandPayload } from "@/lib/band-job";

async function runJob(type: string, payload: string, actorId: string | null) {
  if (type !== "HOUR_BAND") {
    throw new Error(`No handler is registered for job type ${type}.`);
  }
  const parsed = parseBandPayload(payload);
  return applyHourBand(parsed.userId, parsed.weekStart, actorId);
}

export async function enqueueHourBand(userId: string, weekStart: Date, createdById: string) {
  const monday = weekStartOf(weekStart);
  const stamp = isoDate(monday);
  const pending = await prisma.job.findMany({
    where: { type: "HOUR_BAND", status: "pending" },
    select: { id: true, payload: true },
  });
  const duplicate = pending.some((job) => {
    try {
      const parsed = JSON.parse(job.payload) as { userId?: string; weekStart?: string };
      return parsed.userId === userId && parsed.weekStart === stamp;
    } catch {
      return false;
    }
  });
  if (duplicate) return null;

  return prisma.job.create({
    data: {
      type: "HOUR_BAND",
      payload: JSON.stringify({ userId, weekStart: stamp }),
      status: "pending",
      runAt: new Date(),
      createdById,
    },
  });
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      const result = await runJob(job.type, job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
