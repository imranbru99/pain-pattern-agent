import Link from "next/link";
import { PageHeader, Saved } from "@/components/bits";
import { isoDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { can } from "@/lib/permissions";
import { enqueueBand, processJobs } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Jobs" };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("jobs.read");
  const params = await searchParams;
  const [jobs, people] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { createdBy: { select: { email: true } } } }),
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);
  const mayRun = can(actor, "jobs.process");
  return (
    <article>
      <PageHeader
        kicker="Queue"
        title="HOUR_BAND jobs"
        lede="Run due rows here, or use npm run jobs on the install. A skip does not rewrite a filed band."
      />
      <Saved saved={one(params.saved)} error={one(params.error)} text={{ person: "Choose a person.", week: "Enter a day inside the week." }} />
      {one(params.saved) === "duplicate" ? <p className="flash">That week is already waiting in the queue.</p> : null}
      {one(params.processed) ? (
        <p className="flash flash-ok" role="status">
          Processed {one(params.processed)}. Completed {one(params.completed)}. Failed {one(params.failed)}.
        </p>
      ) : null}
      {mayRun ? (
        <>
          <form action={processJobs}>
            <button className="btn btn-copper" type="submit">
              Run due jobs
            </button>
          </form>
          <form action={enqueueBand} className="stack">
            <h2>Enqueue a week</h2>
            <label className="field">
              Person
              <select name="userId">
                {people.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name} ({person.email})
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Any day in the week
              <input type="date" name="weekOf" required defaultValue={isoDate(new Date())} />
            </label>
            <button className="btn" type="submit">
              Queue HOUR_BAND
            </button>
          </form>
        </>
      ) : (
        <p>Your role can read the queue and cannot run it.</p>
      )}
      <div className="table-wrap">
        <table>
          <caption>Recent jobs</caption>
          <thead>
            <tr>
              <th>Type</th>
              <th>Status</th>
              <th>When</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>
                  <Link href={`/admin/jobs/${job.id}`}>{job.type}</Link>
                </td>
                <td>{job.status}</td>
                <td className="mono">{job.createdBy?.email ?? "system"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}
