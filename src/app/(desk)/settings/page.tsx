import { PageHeader, Saved } from "@/components/bits";
import { DeskSettingsForm } from "@/components/desk-forms";
import { one } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Settings" };

export default async function DeskSettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  return (
    <article>
      <PageHeader
        kicker="Your settings"
        title="Notices when a band is filed"
        lede="The install flag bandEnabled is on the city desk. This page only covers your own notice preference."
      />
      <Saved saved={one(params.saved)} />
      <DeskSettingsForm notifyOnBand={user.notifyOnBand} />
    </article>
  );
}
