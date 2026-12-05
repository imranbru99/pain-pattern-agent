import { PageHeader, Saved } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { deleteTestimonial, saveTestimonial } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Quotes" };

export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const params = await searchParams;
  const quotes = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <article>
      <PageHeader kicker="Quotes" title="Lines on the front page" lede="Quotes are display copy. They are not clinical claims." />
      <Saved saved={one(params.saved)} error={one(params.error)} text={{ fields: "Name, role, and a quote of at least a sentence are required." }} />
      {quotes.map((quote) => (
        <form key={quote.id} action={saveTestimonial} className="stack card">
          <input type="hidden" name="id" value={quote.id} />
          <label className="field">
            Name
            <input name="name" defaultValue={quote.name} />
          </label>
          <label className="field">
            Role
            <input name="role" defaultValue={quote.role} />
          </label>
          <label className="field">
            Quote
            <textarea name="quote" defaultValue={quote.quote} />
          </label>
          <label className="field">
            Sort
            <input name="sortOrder" type="number" defaultValue={quote.sortOrder} />
          </label>
          <label className="check">
            <input type="checkbox" name="published" defaultChecked={quote.published} />
            <span>Published</span>
          </label>
          <button className="btn btn-copper" type="submit">
            Save quote
          </button>
        </form>
      ))}
      {quotes.map((quote) => (
        <form key={`del-${quote.id}`} action={deleteTestimonial}>
          <input type="hidden" name="id" value={quote.id} />
          <button className="btn btn-ghost" type="submit">
            Remove {quote.name}
          </button>
        </form>
      ))}
      <h2>New quote</h2>
      <form action={saveTestimonial} className="stack">
        <label className="field">
          Name
          <input name="name" required />
        </label>
        <label className="field">
          Role
          <input name="role" required />
        </label>
        <label className="field">
          Quote
          <textarea name="quote" required />
        </label>
        <label className="field">
          Sort
          <input name="sortOrder" type="number" defaultValue={quotes.length + 1} />
        </label>
        <label className="check">
          <input type="checkbox" name="published" defaultChecked />
          <span>Published</span>
        </label>
        <button className="btn btn-copper" type="submit">
          Add quote
        </button>
      </form>
    </article>
  );
}
