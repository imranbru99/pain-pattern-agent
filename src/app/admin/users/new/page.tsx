import { PageHeader } from "@/components/bits";
import { UserForm } from "@/components/admin-forms";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New account" };

export default async function NewUserPage() {
  await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  return (
    <article>
      <PageHeader kicker="Accounts" title="Create an account" lede="A password of 8 to 72 characters is required. Staff cannot assign ADMIN." />
      <UserForm roles={roles} />
    </article>
  );
}
