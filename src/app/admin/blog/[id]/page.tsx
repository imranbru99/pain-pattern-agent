import { notFound } from "next/navigation";
import { PageHeader, Saved } from "@/components/bits";
import { BlogForm } from "@/components/admin-forms";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { deletePost } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Edit column" };

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("blog.write");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <article>
      <PageHeader kicker={post.slug} title={post.title} />
      <Saved saved={one(query.saved)} error={one(query.error)} text={{ confirm: "Confirm before deleting the column." }} />
      <BlogForm
        defaultAuthor={post.authorName}
        post={{
          id: post.id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          content: post.content,
          authorName: post.authorName,
          published: post.published,
        }}
      />
      <form action={deletePost} className="stack">
        <input type="hidden" name="id" value={post.id} />
        <label className="check">
          <input type="checkbox" name="confirm" />
          <span>Remove this column from the install.</span>
        </label>
        <button className="btn" type="submit">
          Delete column
        </button>
      </form>
    </article>
  );
}
