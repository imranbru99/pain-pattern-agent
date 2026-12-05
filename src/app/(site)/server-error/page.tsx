import Link from "next/link";
import { PageHeader } from "@/components/bits";

export const metadata = { title: "Something went wrong" };

export default function ServerErrorPage() {
  return (
    <article>
      <PageHeader
        kicker="Trouble"
        title="This is the friendly trouble page"
        lede="Hourmark does not publish a /500 route. If a screen fails while rendering, the error view offers a retry and repeats the limit of the ledger."
      />
      <p>
        A failed page is not a reading of your scores. Hourmark does not prescribe pain medicine and does not name a
        diagnosis. A score of 9 or 10, on a page that did open, still stores “Contact your clinician.”
      </p>
      <p>
        <Link href="/">Return to the front page</Link>
      </p>
    </article>
  );
}
