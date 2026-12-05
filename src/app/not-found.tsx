import Link from "next/link";

export const metadata = { title: "Edition missing" };

export default function NotFound() {
  return (
    <main id="main" className="sheet">
      <p className="kicker">Hourmark</p>
      <h1>That page is not in this edition</h1>
      <p className="lede">The address does not match a column, a mark, or a desk page on this install.</p>
      <div className="row">
        <Link className="btn btn-copper" href="/">
          Front page
        </Link>
        <Link className="btn btn-ghost" href="/bands">
          Clock bands
        </Link>
      </div>
    </main>
  );
}
