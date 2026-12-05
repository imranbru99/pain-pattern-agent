import { PageHeader } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Permissions" };

export default async function PermissionsPage() {
  await requireDesk();
  const permissions = await prisma.permission.findMany({
    include: { roles: { include: { role: true } } },
    orderBy: { key: "asc" },
  });
  return (
    <article>
      <PageHeader
        kicker="Permissions"
        title="What each key allows"
        lede="ADMIN passes every check in code. STAFF is the list below minus users.delete and roles.write. USER keeps only the own-mark keys."
      />
      {permissions.map((permission) => (
        <section key={permission.id} className="card">
          <p className="kicker">{permission.key}</p>
          <h2>{permission.name}</h2>
          <p>{permission.description}</p>
          <p className="muted small">
            Held by {permission.roles.map((row) => row.role.name).sort().join(", ") || "no role"}.
          </p>
        </section>
      ))}
    </article>
  );
}
