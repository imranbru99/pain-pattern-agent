import { PageHeader } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";
import { markAllNoticesRead, markNoticeRead } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function NoticesPage() {
  const user = await requireUser();
  const notices = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <article>
      <PageHeader
        kicker="Notices"
        title="In-app notes"
        lede="These stay on the ledger. Hourmark does not email them."
      />
      {notices.some((notice) => !notice.read) ? (
        <form action={markAllNoticesRead}>
          <button className="btn btn-ghost" type="submit">
            Mark all read
          </button>
        </form>
      ) : null}
      {notices.length ? (
        <div className="stack">
          {notices.map((notice) => (
            <article key={notice.id} className="card">
              <p className="kicker">
                {formatStamp(notice.createdAt)} · {notice.read ? "Read" : "Unread"}
              </p>
              <h2>{notice.title}</h2>
              <p>{notice.body}</p>
              {!notice.read ? (
                <form action={markNoticeRead}>
                  <input type="hidden" name="id" value={notice.id} />
                  <button className="btn" type="submit">
                    Mark read
                  </button>
                </form>
              ) : null}
            </article>
          ))}
        </div>
      ) : (
        <p>No notices yet. A filed band can add one when your account is set to receive it.</p>
      )}
    </article>
  );
}
