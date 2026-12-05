import { notFound } from "next/navigation";
import { PageHeader, Saved } from "@/components/bits";
import { UserForm } from "@/components/admin-forms";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { isAdmin } from "@/lib/permissions";
import { deleteUser } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Account" };

export default async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await searchParams;
  const [person, roles] = await Promise.all([
    prisma.user.findUnique({ where: { id }, include: { role: true, _count: { select: { marks: true, bands: true } } } }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!person) notFound();
  return (
    <article>
      <PageHeader
        kicker={person.role.name}
        title={person.name}
        lede={`${person._count.marks} marks and ${person._count.bands} filed bands.`}
      />
      <Saved
        saved={one(query.saved)}
        error={one(query.error)}
        text={{
          confirm: "Tick the confirmation before deleting an account.",
          self: "You cannot delete the account you are signed in with.",
          "last-admin": "Keep at least one admin account.",
        }}
      />
      <UserForm
        roles={roles}
        user={{
          id: person.id,
          name: person.name,
          email: person.email,
          phone: person.phone,
          address: person.address,
          roleId: person.roleId,
          active: person.active,
          notifyOnBand: person.notifyOnBand,
        }}
      />
      {isAdmin(actor) ? (
        <form action={deleteUser} className="stack">
          <h2>Delete account</h2>
          <p>This removes the person, their marks, and their filed bands. Staff cannot reach this action.</p>
          <input type="hidden" name="id" value={person.id} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            <span>I understand this deletion is permanent.</span>
          </label>
          <button className="btn" type="submit">
            Delete account
          </button>
        </form>
      ) : (
        <p className="flash">Staff cannot delete users.</p>
      )}
    </article>
  );
}
