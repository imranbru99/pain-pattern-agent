import Link from "next/link";
import { PageHeader, Saved } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Accounts" };

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("users.read");
  const params = await searchParams;
  const users = await prisma.user.findMany({
    include: { role: true, _count: { select: { marks: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <article>
      <PageHeader kicker="Accounts" title="People on this install" lede="Staff can edit non-admin accounts. Only an admin can delete one." />
      <Saved saved={one(params.saved)} />
      <Link className="btn btn-copper" href="/admin/users/new">
        New account
      </Link>
      <div className="table-wrap">
        <table>
          <caption>{users.length} accounts</caption>
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Marks</th>
              <th>Active</th>
            </tr>
          </thead>
          <tbody>
            {users.map((person) => (
              <tr key={person.id}>
                <td>
                  <Link href={`/admin/users/${person.id}`}>{person.name}</Link>
                  <div className="muted small">{person.email}</div>
                </td>
                <td>{person.role.name}</td>
                <td className="mono">{person._count.marks}</td>
                <td>{person.active ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}
