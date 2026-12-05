import Link from "next/link";
import { PageHeader } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Messages" };

export default async function ContactsPage() {
  await requirePermission("messages.read");
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <article>
      <PageHeader kicker="Contact" title="Messages filed from the public form" lede="Nothing here was emailed. Mark a row noted when the desk has read it." />
      <div className="table-wrap">
        <table>
          <caption>{messages.length} messages</caption>
          <thead>
            <tr>
              <th>When</th>
              <th>From</th>
              <th>Subject</th>
              <th>Noted</th>
            </tr>
          </thead>
          <tbody>
            {messages.map((message) => (
              <tr key={message.id}>
                <td className="mono">{formatStamp(message.createdAt)}</td>
                <td>
                  <Link href={`/admin/contacts/${message.id}`}>{message.name}</Link>
                  <div className="muted small">{message.email}</div>
                </td>
                <td>{message.subject}</td>
                <td>{message.noted ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!messages.length ? <p>No messages yet.</p> : null}
    </article>
  );
}
