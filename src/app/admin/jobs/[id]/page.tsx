import { notFound } from "next/navigation";
import { PageHeader, Saved } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp, one } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Job" };

export default async function JobDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("jobs.read");
  const { id } = await params;
  const query = await searchParams;
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: true } });
  if (!job) notFound();
  return (
    <article>
      <PageHeader kicker={job.type} title={job.status} lede={`Attempt ${job.attempts}. Queued ${formatStamp(job.createdAt)}.`} />
      <Saved saved={one(query.saved)} />
      <p className="mono">{job.payload}</p>
      {job.result ? <p>{job.result}</p> : <p className="muted">No result text yet.</p>}
      {job.lastError ? <p className="flash flash-bad">{job.lastError}</p> : null}
      <p className="muted small">Created by {job.createdBy?.email ?? "the queue"}.</p>
    </article>
  );
}
