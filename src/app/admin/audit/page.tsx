import { PageHeader } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Audit" };

export default async function AuditPage() {
  await requirePermission("audit.read");
  const rows = await prisma.auditLog.findMany({
    include: { actor: { select: { email: true, name: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <article>
      <PageHeader kicker="Audit" title="What the desk changed" lede="Skips, filings, sign-ins, and edits land here." />
      <div className="table-wrap">
        <table>
          <caption>Latest {rows.length} audit rows</caption>
          <thead>
            <tr>
              <th>When</th>
              <th>Action</th>
              <th>Actor</th>
              <th>Detail</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="mono">{formatStamp(row.createdAt)}</td>
                <td>
                  {row.action}
                  <div className="muted small">{row.entity}</div>
                </td>
                <td>{row.actor?.email ?? "system"}</td>
                <td>{row.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}
