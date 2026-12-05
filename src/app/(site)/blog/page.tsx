import Link from "next/link";
import { PageHeader } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";

export const metadata = { title: "Column" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });
  return (
    <article>
      <PageHeader
        kicker="The column"
        title="Notes on hours, averages, and the clinician line"
        lede="Published pieces explain the ledger. They do not diagnose a reader and they do not name a medicine."
      />
      {posts.length ? (
        <ul className="plain">
          {posts.map((post) => (
            <li key={post.id}>
              <h2>
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </h2>
              <p className="muted small">
                {formatDay(post.publishedAt)} · {post.authorName}
              </p>
              <p>{post.excerpt}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p>No column is published yet.</p>
      )}
    </article>
  );
}
