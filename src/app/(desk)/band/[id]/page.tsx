import Link from "next/link";
import { notFound } from "next/navigation";
import { BandPanel } from "@/components/band-panel";
import { PageHeader } from "@/components/bits";
import { MarkTable } from "@/components/mark-table";
import { canViewMark } from "@/lib/access";
import { weekSpan } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Filed band" };

export default async function BandDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const band = await prisma.hourBand.findUnique({ where: { id }, include: { user: true } });
  if (!band || !canViewMark(user, band.userId)) notFound();
  const { start, end } = weekSpan(band.weekStart);
  const marks = await prisma.mark.findMany({
    where: { userId: band.userId, loggedOn: { gte: start, lt: end } },
    include: { user: { select: { name: true, email: true } } },
    orderBy: [{ loggedOn: "asc" }, { clockHour: "asc" }],
  });
  return (
    <article>
      <PageHeader
        kicker={band.user.name}
        title={`Week of ${formatDay(band.weekStart)}`}
        lede="These are the marks inside the Monday week that produced the filing."
      />
      <BandPanel band={band} />
      <MarkTable marks={marks} base="/entries" caption="Marks counted in this filing" />
      <p>
        <Link href="/band">All filed bands</Link>
      </p>
    </article>
  );
}
