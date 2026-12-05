import Link from "next/link";
import { PageHeader } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Roles" };

export default async function RolesPage() {
  await requirePermission("users.read");
  const roles = await prisma.role.findMany({
    include: { _count: { select: { users: true, permissions: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <article>
      <PageHeader
        kicker="Roles"
        title="ADMIN, STAFF, and USER"
        lede="Editing the permission list is an admin act. Staff cannot save a role."
      />
      <div className="table-wrap">
        <table>
          <caption>Roles on this install</caption>
          <thead>
            <tr>
              <th>Role</th>
              <th>People</th>
              <th>Permissions</th>
            </tr>
          </thead>
          <tbody>
            {roles.map((role) => (
              <tr key={role.id}>
                <td>
                  <Link href={`/admin/roles/${role.id}`}>{role.name}</Link>
                  <div className="muted small">{role.description}</div>
                </td>
                <td className="mono">{role._count.users}</td>
                <td className="mono">{role._count.permissions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}
