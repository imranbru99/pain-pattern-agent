import Link from "next/link";

export const metadata = { title: "Not allowed" };

export default function ForbiddenPage() {
  return (
    <main id="main" className="sheet">
      <p className="kicker">City desk</p>
      <h1>That page is closed to this role</h1>
      <p className="lede">
        Staff can keep marks, run HOUR_BAND, and edit the column. Staff cannot edit roles or delete accounts. A member
        ledger stays on the member’s own marks.
      </p>
      <div className="row">
        <Link className="btn btn-copper" href="/dashboard">
          Back to the ledger
        </Link>
        <Link className="btn btn-ghost" href="/">
          Front page
        </Link>
      </div>
    </main>
  );
}
