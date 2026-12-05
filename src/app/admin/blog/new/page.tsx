import { PageHeader } from "@/components/bits";
import { BlogForm } from "@/components/admin-forms";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New column" };

export default async function NewPostPage() {
  const actor = await requirePermission("blog.write");
  return (
    <article>
      <PageHeader kicker="Column" title="Write a column" lede="Separate paragraphs with a blank line. A line that starts with ## becomes a heading." />
      <BlogForm defaultAuthor={actor.name} />
    </article>
  );
}
