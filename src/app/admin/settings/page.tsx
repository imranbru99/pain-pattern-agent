import { PageHeader, Saved } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Install settings" };

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("settings.write");
  const params = await searchParams;
  const rows = await prisma.setting.findMany();
  const map = new Map(rows.map((row) => [row.key, row.value]));
  return (
    <article>
      <PageHeader
        kicker="Settings"
        title="Flags and the masthead"
        lede="bandEnabled controls HOUR_BAND. Off means the job skips and does not rewrite a filed band."
      />
      <Saved saved={one(params.saved)} error={one(params.error)} text={{ email: "Enter a valid desk email." }} />
      <form action={saveSettings} className="stack">
        <label className="field">
          Company name
          <input name="companyName" defaultValue={map.get("companyName") ?? "Hourmark"} />
        </label>
        <label className="field">
          Desk email
          <input name="supportEmail" type="email" defaultValue={map.get("supportEmail") ?? "desk@hourmark.test"} />
        </label>
        <label className="field">
          Column name
          <input name="columnName" defaultValue={map.get("columnName") ?? "The hour column"} />
        </label>
        <label className="check">
          <input type="checkbox" name="bandEnabled" defaultChecked={(map.get("bandEnabled") ?? "true") === "true"} />
          <span>bandEnabled. When this is off, HOUR_BAND does not write or change a band.</span>
        </label>
        <label className="check">
          <input type="checkbox" name="registrationOpen" defaultChecked={(map.get("registrationOpen") ?? "true") === "true"} />
          <span>registrationOpen. New member accounts can be created from the public form.</span>
        </label>
        <button className="btn btn-copper" type="submit">
          Save settings
        </button>
      </form>
    </article>
  );
}
