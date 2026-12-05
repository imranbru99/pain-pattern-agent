import { PageHeader, Saved } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay, one } from "@/lib/format";
import { deleteMedia, saveMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Media register" };

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const params = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <article>
      <PageHeader
        kicker="Media"
        title="A register of named marks"
        lede="This page records a name, a path label, and a note. It does not upload a file."
      />
      <Saved saved={one(params.saved)} error={one(params.error)} text={{ fields: "Name, path, and mime are required." }} />
      <div className="table-wrap">
        <table>
          <caption>Registered names</caption>
          <thead>
            <tr>
              <th>Name</th>
              <th>Path</th>
              <th>Mime</th>
              <th>Note</th>
            </tr>
          </thead>
          <tbody>
            {assets.map((asset) => (
              <tr key={asset.id}>
                <td>
                  {asset.name}
                  <div className="muted small">{formatDay(asset.createdAt)}</div>
                </td>
                <td className="mono">{asset.path}</td>
                <td className="mono">{asset.mime}</td>
                <td>{asset.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {assets.map((asset) => (
        <form key={asset.id} action={deleteMedia}>
          <input type="hidden" name="id" value={asset.id} />
          <button className="btn btn-ghost" type="submit">
            Remove {asset.name}
          </button>
        </form>
      ))}
      <h2>Add a name</h2>
      <form action={saveMedia} className="stack">
        <label className="field">
          Name
          <input name="name" required />
        </label>
        <label className="field">
          Path label
          <input name="path" required placeholder="column/example" />
        </label>
        <label className="field">
          Mime label
          <input name="mime" required placeholder="text/plain" />
        </label>
        <label className="field">
          Note
          <textarea name="note" />
        </label>
        <button className="btn btn-copper" type="submit">
          Add to the register
        </button>
      </form>
    </article>
  );
}
