import Link from "next/link";
import { PageHeader, Saved } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay, one } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Column desk" };

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("blog.write");
  const params = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <article>
      <PageHeader kicker="Column" title="Pieces on the public site" lede="Unpublished drafts stay off the public column and the sitemap." />
      <Saved saved={one(params.saved)} />
      <Link className="btn btn-copper" href="/admin/blog/new">
        New column
      </Link>
      <ul className="plain">
        {posts.map((post) => (
          <li key={post.id}>
            <Link href={`/admin/blog/${post.id}`}>{post.title}</Link>
            <span className="muted">
              {" "}
              · {post.published ? "Published" : "Draft"} · {formatDay(post.publishedAt)}
            </span>
          </li>
        ))}
      </ul>
    </article>
  );
}
