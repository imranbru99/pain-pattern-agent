import Link from "next/link";
import { PageHeader } from "@/components/bits";
import { prisma } from "@/lib/db";

export const metadata = { title: "Prices" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <article>
      <PageHeader
        kicker="Price labels"
        title="Labels, not a checkout"
        lede="Each price is text stored on the plan. Hourmark does not take a card, start a subscription, or send an invoice."
      />
      <div className="stack">
        {plans.map((plan) => (
          <section key={plan.id} className={plan.highlighted ? "card soft" : "card"}>
            <p className="kicker">{plan.highlighted ? "Marked on the rate card" : "Rate card"}</p>
            <h2>
              {plan.name} · {plan.price}
            </h2>
            <p className="muted">{plan.period}</p>
            <p>{plan.description}</p>
            <ul className="plain">
              {plan.features
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
                .map((line) => (
                  <li key={line}>{line}</li>
                ))}
            </ul>
          </section>
        ))}
      </div>
      <p>
        To ask about a label, <Link href="/contact">write to the desk</Link>. The message is stored here. It is not
        emailed.
      </p>
    </article>
  );
}
