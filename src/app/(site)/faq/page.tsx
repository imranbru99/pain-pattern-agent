import { PageHeader } from "@/components/bits";

export const metadata = { title: "FAQ" };

const faqs = [
  ["What do I log?", "A score from 0 to 10, a clock hour from 0 to 23, and one activity word. The calendar day is the date of the mark."],
  ["What is an activity word?", "One word for what you were doing, such as stairs or typing. Letters, and an apostrophe or hyphen if you need one. Two to twenty-four characters. It is not a diagnosis."],
  ["Which hours are evening?", "17, 18, 19, 20, and 21. That is 17:00 through 21:00."],
  ["Does night include midnight?", "Yes. Night is 22, 23, 0, 1, 2, 3, and 4."],
  ["How is the average rounded?", "Sum of scores in the band, divided by the count, then rounded to two decimal places. 6, 7, and 9 become 7.33."],
  ["What if two bands tie?", "The band with more marks wins. If the counts also match, the earlier name in morning, afternoon, evening, night wins."],
  ["What does a score of 9 do?", "The mark stores the exact line “Contact your clinician.” Hourmark does not prescribe pain medicine and does not name a diagnosis."],
  ["What does bandEnabled do?", "When the flag is off, HOUR_BAND finishes as a skip. It does not create a band and it does not change a band that is already filed."],
  ["Who can delete my account?", "Only an admin, and the server action checks that role. Staff cannot delete users or edit role permissions."],
  ["Is there a checkout?", "No. Prices on the public page are labels. There is no card form."],
  ["Do you email me?", "No. Notices stay in the app. Contact messages stay in the database on this install."],
  ["Can I export?", "Yes. The export page downloads CSV. Members export their own marks. A desk role with permission can export every ledger."],
];

export default function FaqPage() {
  return (
    <article>
      <PageHeader kicker="Questions" title="Straight answers about the hour column" />
      {faqs.map(([question, answer]) => (
        <section key={question}>
          <h2>{question}</h2>
          <p>{answer}</p>
        </section>
      ))}
    </article>
  );
}
