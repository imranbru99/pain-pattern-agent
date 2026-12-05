import { PageHeader, Saved } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { deletePlan, savePlan } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Price labels" };

export default async function AdminPricingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const params = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <article>
      <PageHeader kicker="Prices" title="Labels on the rate card" lede="The price field is text. Saving it does not open a checkout." />
      <Saved saved={one(params.saved)} error={one(params.error)} text={{ fields: "Name, price label, and description are required." }} />
      {plans.map((plan) => (
        <form key={plan.id} action={savePlan} className="stack card">
          <input type="hidden" name="id" value={plan.id} />
          <div className="grid-2">
            <label className="field">
              Name
              <input name="name" defaultValue={plan.name} />
            </label>
            <label className="field">
              Price label
              <input name="price" defaultValue={plan.price} />
            </label>
            <label className="field">
              Period label
              <input name="period" defaultValue={plan.period} />
            </label>
            <label className="field">
              Sort
              <input name="sortOrder" type="number" defaultValue={plan.sortOrder} />
            </label>
          </div>
          <label className="field">
            Description
            <textarea name="description" defaultValue={plan.description} />
          </label>
          <label className="field">
            Features, one per line
            <textarea name="features" defaultValue={plan.features} />
          </label>
          <label className="check">
            <input type="checkbox" name="highlighted" defaultChecked={plan.highlighted} />
            <span>Highlight on the rate card</span>
          </label>
          <button className="btn btn-copper" type="submit">
            Save label
          </button>
        </form>
      ))}
      {plans.map((plan) => (
        <form key={`del-${plan.id}`} action={deletePlan}>
          <input type="hidden" name="id" value={plan.id} />
          <button className="btn btn-ghost" type="submit">
            Remove {plan.name}
          </button>
        </form>
      ))}
      <h2>New label</h2>
      <form action={savePlan} className="stack">
        <label className="field">
          Name
          <input name="name" required />
        </label>
        <label className="field">
          Price label
          <input name="price" required placeholder="Complimentary" />
        </label>
        <label className="field">
          Period label
          <input name="period" defaultValue="Label only" />
        </label>
        <label className="field">
          Description
          <textarea name="description" required />
        </label>
        <label className="field">
          Features, one per line
          <textarea name="features" />
        </label>
        <button className="btn btn-copper" type="submit">
          Add label
        </button>
      </form>
    </article>
  );
}
