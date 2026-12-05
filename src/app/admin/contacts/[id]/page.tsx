import { notFound } from "next/navigation";
import { PageHeader, Saved } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatStamp, one } from "@/lib/format";
import { noteMessage } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Message" };

export default async function ContactDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("messages.read");
  const { id } = await params;
  const query = await searchParams;
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) notFound();
  return (
    <article>
      <PageHeader kicker={formatStamp(message.createdAt)} title={message.subject} lede={`${message.name} · ${message.email}`} />
      <Saved saved={one(query.saved)} />
      <p>{message.message}</p>
      <form action={noteMessage}>
        <input type="hidden" name="id" value={message.id} />
        <label className="check">
          <input type="checkbox" name="noted" defaultChecked={message.noted} />
          <span>Noted by the desk</span>
        </label>
        <button className="btn btn-copper" type="submit">
          Update
        </button>
      </form>
    </article>
  );
}
