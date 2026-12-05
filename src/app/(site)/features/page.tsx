import { PageHeader } from "@/components/bits";
import { Disclaimer } from "@/components/disclaimer";

export const metadata = { title: "Features" };

const features = [
  ["Marks", "Create, read, update, and remove a score, a clock hour, and an activity word. Staff with the right permission can write on another person’s ledger."],
  ["Hour band", "A page for the filed week: the winning band, four averages, and the counts behind them."],
  ["Severe list", "Every mark scored 9 or 10, with the stored clinician line beside it."],
  ["Calendar", "A Monday-first month. Each day shows the hour and the score that were logged."],
  ["CSV", "Download your own marks. A desk role with export permission can download every ledger."],
  ["Guide and notices", "The guide states the rules in plain language. Notices stay inside the app. No email is sent."],
  ["City desk", "Metrics, charts, accounts, roles, permissions, audit, the job queue, settings, the column, contacts, quotes, price labels, a media register, and notices."],
  ["Flag", "bandEnabled is a setting. Off means the next HOUR_BAND run skips and leaves the filed band untouched."],
  ["Theme", "Ink black is the default column. Newsprint is the light paper. The choice is kept in this browser."],
];

export default function FeaturesPage() {
  return (
    <article>
      <PageHeader
        kicker="Features"
        title="What the column actually keeps"
        lede="Every screen is a view of marks, bands, or the desk that looks after them."
      />
      <Disclaimer />
      {features.map(([title, body]) => (
        <section key={title}>
          <h2>{title}</h2>
          <p>{body}</p>
        </section>
      ))}
    </article>
  );
}
