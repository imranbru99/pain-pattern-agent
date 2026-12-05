import { notFound } from "next/navigation";
import { BandPanel } from "@/components/band-panel";
import { PageHeader } from "@/components/bits";
import { MarkTable } from "@/components/mark-table";
import { weekSpan } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Band detail" };

export default async function AdminBandPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("marks.read.all");
  const { id } = await params;
  const band = await prisma.hourBand.findUnique({ where: { id }, include: { user: true } });
  if (!band) notFound();
  const { start, end } = weekSpan(band.weekStart);
  const marks = await prisma.mark.findMany({
    where: { userId: band.userId, loggedOn: { gte: start, lt: end } },
    include: { user: { select: { name: true, email: true } } },
    orderBy: [{ clockHour: "asc" }],
  });
  return (
    <article>
      <PageHeader kicker={band.user.email} title={`Week of ${formatDay(band.weekStart)}`} lede={band.detail} />
      <BandPanel band={band} />
      <MarkTable marks={marks} base="/admin/entries" caption="Marks inside this filed week" />
    </article>
  );
}
