import Link from "next/link";
import { Disclaimer } from "@/components/disclaimer";
import { BAND_HOURS, BAND_LABEL, BANDS, PRODUCT_DESCRIPTION } from "@/lib/bands";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";

export default async function HomePage() {
  const [posts, quotes, plans] = await Promise.all([
    prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, take: 3 }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  const example = [
    ["Morning", "2, 3, 4", "3.00"],
    ["Afternoon", "4, 5", "4.50"],
    ["Evening", "6, 7, 9", "7.33"],
    ["Night", "1, 2", "1.50"],
  ];

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "Hourmark",
            applicationCategory: "LifestyleApplication",
            description: PRODUCT_DESCRIPTION,
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
              description: "Price labels are display text. Hourmark has no checkout.",
            },
          }),
        }}
      />
      <p className="kicker">Clock-hour ledger</p>
      <h1>Which part of the day carries the highest average this week</h1>
      <p className="lede">
        Hourmark keeps three facts on a line: a score from 0 to 10, the clock hour, and one activity word. The HOUR_BAND
        job then files morning, afternoon, evening, or night.
      </p>
      <Disclaimer />
      <div className="grid-4">
        {BANDS.map((band) => (
          <section key={band} className="card">
            <p className="kicker">{BAND_HOURS[band]}</p>
            <h2>{BAND_LABEL[band]}</h2>
            <p className="small">
              {band === "night"
                ? "Hours 22, 23, 0, 1, 2, 3, and 4. The band wraps midnight."
                : `Every mark whose clock hour falls in ${BAND_HOURS[band]}.`}
            </p>
          </section>
        ))}
      </div>
      <h2>A worked week</h2>
      <p>
        The averages below are the arithmetic the job uses. Empty bands stay blank. The highest average is the filed
        band. Here evening is 7.33, above afternoon 4.50, morning 3.00, and night 1.50.
      </p>
      <div className="table-wrap">
        <table>
          <caption>Worked example, not a live personal record</caption>
          <thead>
            <tr>
              <th>Band</th>
              <th>Scores</th>
              <th>Average</th>
            </tr>
          </thead>
          <tbody>
            {example.map(([band, scores, avg]) => (
              <tr key={band}>
                <td className={band === "Evening" ? "win" : undefined}>{band}</td>
                <td className="mono">{scores}</td>
                <td className="mono">{avg}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        The 9 sits at 20:00, inside evening, and stores “Contact your clinician.” A mark from an earlier week is left
        out of this week’s averages. When the bandEnabled flag is off, HOUR_BAND skips and does not rewrite the filed
        band.
      </p>
      <div className="row">
        <Link className="btn btn-copper" href="/register">
          Open a ledger
        </Link>
        <Link className="btn btn-ghost" href="/how-it-works">
          Read the method
        </Link>
      </div>
      <h2>Latest column</h2>
      {posts.length ? (
        <ul className="plain">
          {posts.map((post) => (
            <li key={post.id}>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              <span className="muted"> · {formatDay(post.publishedAt)}</span>
              <p className="small">{post.excerpt}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p>The column has no published piece yet. The desk can file one from the city desk.</p>
      )}
      <h2>From the reading room</h2>
      {quotes.map((quote) => (
        <blockquote key={quote.id} className="card">
          <p>“{quote.quote}”</p>
          <p className="muted small">
            {quote.name}, {quote.role}
          </p>
        </blockquote>
      ))}
      <h2>Price labels</h2>
      <p>These are labels. There is no checkout, no card form, and no invoice on this install.</p>
      <div className="stack">
        {plans.map((plan) => (
          <section key={plan.id} className="card">
            <p className="kicker">{plan.period}</p>
            <h3>
              {plan.name} · {plan.price}
            </h3>
            <p>{plan.description}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
