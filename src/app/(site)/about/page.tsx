import { PageHeader } from "@/components/bits";
import { Disclaimer } from "@/components/disclaimer";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <article>
      <PageHeader
        kicker="About the column"
        title="A ledger of hours, not a map of the body"
        lede="Hourmark is for a person who wants to see which part of the day carries the heavier scores this week."
      />
      <Disclaimer />
      <p>
        Each mark is small on purpose. You write a score from 0 to 10, the clock hour the score belongs to, and one
        activity word such as stairs, typing, or commute. The word is a label for what you were doing. It is not a
        diagnosis, and the column never asks for one.
      </p>
      <p>
        Once a week’s marks are in, the HOUR_BAND job groups them into morning (05:00–11:00), afternoon (12:00–16:00),
        evening (17:00–21:00), and night (22:00–04:00). It averages the scores inside each band that has marks. The band
        with the highest average is the one that gets filed.
      </p>
      <p>
        Night wraps midnight, so 22:00 and 02:00 are the same band. A mark dated last week does not move this week’s
        averages. The week runs Monday through Sunday.
      </p>
      <p>
        A score of 9 or 10 stores the sentence “Contact your clinician.” That sentence is a reminder kept beside the
        mark. Hourmark does not prescribe pain medicine, does not suggest a dose, and does not name a condition.
      </p>
      <p>
        The install keeps accounts for an admin, a staff desk, and a member. Staff can run the queue and edit marks.
        Staff cannot edit roles or delete users. Those two acts stay on the admin account, and the server actions refuse
        them even if a form is altered.
      </p>
      <h2>What the column refuses</h2>
      <ul className="plain">
        <li>No pain medicine, no dose, and no treatment plan.</li>
        <li>No diagnosis field and no condition name generated from a score.</li>
        <li>No email delivery, no card checkout, no file upload, and no live model call.</li>
        <li>No rewrite of a filed band while the bandEnabled flag is off.</li>
      </ul>
    </article>
  );
}
