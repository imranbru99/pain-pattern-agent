import { PageHeader, Saved } from "@/components/bits";
import { ProfileForm } from "@/components/desk-forms";
import { one } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Profile" };

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  return (
    <article>
      <PageHeader kicker="Profile" title="The name on the ledger" lede="Email is the sign-in name and is changed by the city desk." />
      <Saved saved={one(params.saved)} />
      <p className="mono">{user.email}</p>
      <ProfileForm user={user} />
    </article>
  );
}
