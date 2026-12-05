import Link from "next/link";
import { PageHeader } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Metrics" };

export default async function AdminHomePage() {
  await requireDesk();
  const [people, marks, severe, bands, pending, failed, messages, posts, evening] = await Promise.all([
    prisma.user.count(),
    prisma.mark.count(),
    prisma.mark.count({ where: { score: { gte: 9 } } }),
    prisma.hourBand.count(),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.job.count({ where: { status: "failed" } }),
    prisma.contactMessage.count({ where: { noted: false } }),
    prisma.blogPost.count({ where: { published: true } }),
    prisma.hourBand.count({ where: { winningBand: "evening" } }),
  ]);
  const stats = [
    ["Accounts", people, "/admin/users"],
    ["Marks", marks, "/admin/entries"],
    ["Scores 9–10", severe, "/admin/entries?min=9"],
    ["Filed bands", bands, "/admin/bands"],
    ["Evening filings", evening, "/admin/bands"],
    ["Jobs waiting", pending, "/admin/jobs"],
    ["Jobs failed", failed, "/admin/jobs"],
    ["Unread messages", messages, "/admin/contacts"],
    ["Published columns", posts, "/admin/blog"],
  ];
  return (
    <article>
      <PageHeader
        kicker="City desk"
        title="The install at a glance"
        lede="Counts from this SQLite file. The product files an hour band. It does not file a diagnosis."
      />
      <div className="stats">
        {stats.map(([label, value, href]) => (
          <Link key={label} href={String(href)} className="stat">
            <b>{value}</b>
            {label}
          </Link>
        ))}
      </div>
      <p>
        Run the queue from <Link href="/admin/jobs">jobs</Link>. Turn bandEnabled off from{" "}
        <Link href="/admin/settings">settings</Link> when a run should skip without rewriting a band.
      </p>
    </article>
  );
}
