import { notFound } from "next/navigation";
import { Disclaimer } from "@/components/disclaimer";
import { Prose } from "@/components/prose";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  return { title: post?.title ?? "Column", description: post?.excerpt };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, published: true } });
  if (!post) notFound();
  return (
    <article>
      <p className="kicker">
        {formatDay(post.publishedAt)} · {post.authorName}
      </p>
      <h1>{post.title}</h1>
      <p className="lede">{post.excerpt}</p>
      <Disclaimer />
      <Prose content={post.content} />
    </article>
  );
}
