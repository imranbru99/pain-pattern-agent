import Link from "next/link";
import { PageHeader } from "@/components/bits";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Export" };

export default async function ExportPage() {
  const user = await requireUser();
  const all = can(user, "export.marks") || can(user, "marks.read.all");
  return (
    <article>
      <PageHeader
        kicker="CSV"
        title="Take the marks with you"
        lede="The file has the day, clock hour, band, score, activity word, and clinician line. It is not a prescription."
      />
      <div className="row">
        <a className="btn btn-copper" href="/api/marks/export">
          Download my marks
        </a>
        {all ? (
          <a className="btn btn-ghost" href="/api/marks/export?scope=all">
            Download every ledger
          </a>
        ) : (
          <p className="muted">Your role exports only your own marks.</p>
        )}
      </div>
      <p>
        Columns: date, clock_hour, band, score, activity, clinician_note, person, email. A score under 9 leaves the
        clinician note empty. See the <Link href="/guide">guide</Link> for the band hours.
      </p>
    </article>
  );
}
