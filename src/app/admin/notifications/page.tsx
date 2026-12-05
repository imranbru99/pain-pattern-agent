import { PageHeader, Saved } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp, one } from "@/lib/format";
import { saveNotice } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function AdminNoticesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("notifications.read");
  const params = await searchParams;
  const [notices, people] = await Promise.all([
    prisma.notification.findMany({
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: 40,
    }),
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);
  return (
    <article>
      <PageHeader kicker="Notices" title="In-app notes across accounts" lede="Filing a notice writes a row. It does not send email." />
      <Saved
        saved={one(params.saved)}
        error={one(params.error)}
        text={{ fields: "Title and body are required.", person: "Choose an account." }}
      />
      <form action={saveNotice} className="stack">
        <label className="field">
          Account
          <select name="userId">
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name} ({person.email})
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Title
          <input name="title" required />
        </label>
        <label className="field">
          Body
          <textarea name="body" required />
        </label>
        <button className="btn btn-copper" type="submit">
          File notice
        </button>
      </form>
      <div className="table-wrap">
        <table>
          <caption>Recent notices</caption>
          <thead>
            <tr>
              <th>When</th>
              <th>Account</th>
              <th>Title</th>
              <th>Read</th>
            </tr>
          </thead>
          <tbody>
            {notices.map((notice) => (
              <tr key={notice.id}>
                <td className="mono">{formatStamp(notice.createdAt)}</td>
                <td>{notice.user.email}</td>
                <td>
                  {notice.title}
                  <div className="muted small">{notice.body}</div>
                </td>
                <td>{notice.read ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}
