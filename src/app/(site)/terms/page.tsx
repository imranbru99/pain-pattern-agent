import { PageHeader } from "@/components/bits";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <article className="prose">
      <PageHeader
        kicker="Terms"
        title="How this ledger may be used"
        lede="Hourmark is a personal clock-hour record. It is not a clinic, a pharmacy, or a diagnosis service."
      />
      <h2>The record</h2>
      <p>
        You are responsible for the scores, hours, and activity words you file. The HOUR_BAND result is an average of
        those numbers for one Monday-to-Sunday week. It is not a medical opinion.
      </p>
      <h2>The clinician line</h2>
      <p>
        A score of 9 or 10 stores “Contact your clinician.” That storage is automatic. It does not create an appointment,
        send a message to a clinic, or prescribe pain medicine.
      </p>
      <h2>Accounts and roles</h2>
      <p>
        Keep your password private. Admins may manage accounts and role permissions. Staff may edit marks and run the
        job queue. Staff cannot edit roles or delete users, and the server actions enforce that limit.
      </p>
      <h2>Prices</h2>
      <p>
        Prices shown on the public page are labels. There is no checkout. Asking about a label through the contact form
        does not create a bill.
      </p>
      <h2>Availability</h2>
      <p>
        The queue runs when someone uses the admin run button or npm run jobs. A mark can sit unread by HOUR_BAND until
        that happens. If bandEnabled is off, the job skips on purpose.
      </p>
    </article>
  );
}
