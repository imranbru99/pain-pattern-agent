import { notFound } from "next/navigation";
import { PageHeader, Saved } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { isAdmin } from "@/lib/permissions";
import { saveRole } from "@/server/admin-actions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Role" };

export default async function RoleDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requireDesk();
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: true },
  });
  if (!role) notFound();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  const selected = new Set(role.permissions.map((row) => row.permissionId));
  const admin = isAdmin(actor);
  return (
    <article>
      <PageHeader kicker="Role" title={role.name} lede={admin ? "Saving replaces the permission set." : "Staff can read this list and cannot save it."} />
      <Saved saved={one(query.saved)} error={one(query.error)} text={{ description: "The description needs at least 8 characters." }} />
      <form action={saveRole} className="stack">
        <input type="hidden" name="id" value={role.id} />
        <label className="field">
          Description
          <textarea name="description" defaultValue={role.description} disabled={!admin} />
        </label>
        {permissions.map((permission) => (
          <label className="check" key={permission.id}>
            <input
              type="checkbox"
              name="permissionId"
              value={permission.id}
              defaultChecked={selected.has(permission.id)}
              disabled={!admin}
            />
            <span>
              <strong>{permission.name}</strong> — {permission.key}. {permission.description}
            </span>
          </label>
        ))}
        {admin ? (
          <button className="btn btn-copper" type="submit">
            Save role
          </button>
        ) : (
          <p className="flash">Staff cannot edit roles.</p>
        )}
      </form>
    </article>
  );
}
