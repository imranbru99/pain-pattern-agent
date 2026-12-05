import Link from "next/link";
import { PageHeader } from "@/components/bits";
import { MarkFilters } from "@/components/mark-filters";
import { MarkTable } from "@/components/mark-table";
import { markWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { markQuery } from "@/lib/filters";
import { one } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Marks" };

export default async function EntriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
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
    where: markQuery(markWhere(user), values),
    include: { user: { select: { name: true, email: true } } },
    orderBy: [{ loggedOn: "desc" }, { clockHour: "desc" }],
    take: 200,
  });
  return (
    <article>
      <PageHeader
        kicker="Marks"
        title="Score, hour, activity"
        lede="Each row is one clock hour. The band is derived from that hour when HOUR_BAND runs."
      />
      <div className="row">
        <Link className="btn btn-copper" href="/entries/new">
          New mark
        </Link>
      </div>
      <MarkFilters action="/entries" values={values} />
      <MarkTable marks={marks} base="/entries" caption={`${marks.length} marks in this view`} />
    </article>
  );
}
