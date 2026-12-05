import { PageHeader } from "@/components/bits";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article className="prose">
      <PageHeader
        kicker="Privacy"
        title="What this install stores"
        lede="Hourmark keeps the ledger on this machine’s SQLite file. It does not sell marks and it does not email them."
      />
      <h2>Accounts</h2>
      <p>
        An account stores a name, an email, a password hash made with bcrypt, an optional phone and address, a role, and
        whether you want an in-app notice when a band is filed. The password itself is not stored.
      </p>
      <h2>Marks</h2>
      <p>
        A mark stores the calendar day, the clock hour, the score, the activity word, and, when the score is 9 or 10,
        the line “Contact your clinician.” Members see their own marks. Staff and admin roles with the matching
        permission can see every ledger on this install.
      </p>
      <h2>Session</h2>
      <p>
        Signing in sets an httpOnly cookie named hourmark_session. The value is a JWT signed with HS256. It holds the
        account id, email, and role, and it expires after seven days. Page scripts cannot read the cookie.
      </p>
      <h2>Messages and notices</h2>
      <p>
        The contact form stores the name, email, subject, and message in the database. Notices are rows shown inside
        the app. This install does not send email and does not call an outside model.
      </p>
      <h2>Theme</h2>
      <p>
        The ink or newsprint choice is saved in localStorage under hourmark-theme. It never leaves the browser as part
        of a mark.
      </p>
      <h2>Removal</h2>
      <p>
        An admin can delete an account. That removal takes the account’s marks, filed bands, and notices with it. Staff
        cannot delete users. You can also remove your own marks from the ledger page.
      </p>
    </article>
  );
}
