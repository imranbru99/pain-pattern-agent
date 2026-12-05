import { PageHeader } from "@/components/bits";
import { Disclaimer } from "@/components/disclaimer";

export const metadata = { title: "How it works" };

const steps = [
  {
    title: "Write three facts",
    body: "Choose the calendar day, the clock hour from 0 to 23, a score from 0 to 10, and one activity word. Two words are rejected. The hour, not the minute, is what the band uses.",
  },
  {
    title: "The hour picks a band",
    body: "5 through 11 are morning. 12 through 16 are afternoon. 17 through 21 are evening. 22, 23, 0, 1, 2, 3, and 4 are night.",
  },
  {
    title: "A nine stores a line",
    body: "If the score is 9 or 10, the mark stores “Contact your clinician.” Lower scores store an empty clinician line. The line is not a prescription.",
  },
  {
    title: "HOUR_BAND waits on the queue",
    body: "Saving a mark enqueues a job for that Monday-to-Sunday week. The admin desk runs due jobs, or you run npm run jobs on the install. The job is a row in the Job table, not a hidden timer.",
  },
  {
    title: "The highest average is filed",
    body: "Scores in each band are summed and divided by how many marks that band holds, then rounded to two decimal places. The highest average wins. A tie goes to the band with more marks, then to the earlier name in morning, afternoon, evening, night. Bands with no marks stay blank and cannot win.",
  },
  {
    title: "The flag can hold the pen",
    body: "bandEnabled lives in Setting. When it is off, the job completes with a skip note, writes an audit row, and does not create or change the HourBand row.",
  },
];

export default function HowItWorksPage() {
  return (
    <article>
      <PageHeader
        kicker="Method"
        title="From a clock hour to a filed band"
        lede="The desk copy uses the same arithmetic as a member ledger. Nothing in the method names a condition."
      />
      <Disclaimer />
      <ol className="steps">
        {steps.map((step, index) => (
          <li key={step.title}>
            <strong>
              {index + 1}. {step.title}.
            </strong>{" "}
            {step.body}
          </li>
        ))}
      </ol>
      <h2>Worked arithmetic</h2>
      <p>
        Morning scores 2, 3, and 4 average 3.00. Afternoon scores 4 and 5 average 4.50. Evening scores 6, 7, and 9
        average 7.33. Night scores 1 and 2 average 1.50. Evening is filed. The 9 stores the clinician line. A morning
        score of 8 from the previous week is ignored, so morning stays 3.00 across three marks rather than 4.25 across
        four.
      </p>
    </article>
  );
}
