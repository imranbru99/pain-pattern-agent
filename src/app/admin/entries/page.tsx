import Link from "next/link";
import { PageHeader, Saved } from "@/components/bits";
import { MarkFilters } from "@/components/mark-filters";
import { MarkTable } from "@/components/mark-table";
import { prisma } from "@/lib/db";
import { markQuery } from "@/lib/filters";
import { one } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All marks" };

export default async function AdminEntriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("marks.read.all");
  const params = await searchParams;
  const values = {
    from: one(params.from),
    to: one(params.to),
    hour: one(params.hour),
    band: one(params.band),
    min: one(params.min),
    activity: one(params.activity),
  };
  const marks = await prisma.mark.findMany({
    where: markQuery({}, values),
    include: { user: { select: { name: true, email: true } } },
    orderBy: [{ loggedOn: "desc" }, { clockHour: "desc" }],
    take: 200,
  });
  return (
    <article>
      <PageHeader kicker="Ledger" title="Every mark on this install" lede="Filters narrow by day, hour, band, score, and activity word." />
      <Saved saved={one(params.saved)} />
      <Link className="btn btn-copper" href="/admin/entries/new">
        New mark
      </Link>
      <MarkFilters action="/admin/entries" values={values} />
      <MarkTable marks={marks} base="/admin/entries" caption={`${marks.length} marks`} />
    </article>
  );
}
