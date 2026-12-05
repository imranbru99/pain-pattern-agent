import { PageHeader } from "@/components/bits";
import { BAND_HOURS, BAND_LABEL, BANDS, CLINICIAN_LINE, hoursForBand, NO_MEDICINE } from "@/lib/bands";
import { formatHour } from "@/lib/format";

export const metadata = { title: "Guide" };

export default function GuidePage() {
  return (
    <article className="prose">
      <PageHeader
        kicker="Guide"
        title="How to keep the hour column"
        lede={NO_MEDICINE}
      />
      <h2>The three fields</h2>
      <p>
        Log the calendar day, a clock hour from 00:00 through 23:00, a whole-number score from 0 to 10, and one activity
        word. The word is letters only, two to twenty-four characters. Stairs, typing, and commute are the sort of word
        the column expects.
      </p>
      <h2>The four bands</h2>
      {BANDS.map((band) => (
        <p key={band}>
          <strong>
            {BAND_LABEL[band]} ({BAND_HOURS[band]}).
          </strong>{" "}
          {hoursForBand(band).map((hour) => formatHour(hour)).join(", ")}.
        </p>
      ))}
      <h2>The average</h2>
      <p>
        HOUR_BAND looks only at marks whose dates fall on the Monday through Sunday you queued. It groups them by the
        clock hour. Each band’s average is the sum of its scores divided by its count, rounded to two decimal places. A
        band with no marks is blank and cannot win. The highest average is filed. If two averages match, the larger
        count wins. If those match too, morning beats afternoon, afternoon beats evening, and evening beats night only
        when the numbers are equal — the scan order is morning, afternoon, evening, night, and an equal average does not
        replace the earlier winner unless the count is higher.
      </p>
      <h2>A nine</h2>
      <p>
        A score of 9 or 10 stores “{CLINICIAN_LINE}” on that mark and counts toward the severe total on the filed band.
        The sentence is a reminder to speak with a clinician. It is not a medicine order and it is not a diagnosis.
      </p>
      <h2>The flag</h2>
      <p>
        bandEnabled is an install setting. Off means the job records a skip in the audit log and leaves any existing
        HourBand row exactly as it was, including its timestamp. On means the job writes the averages for that week.
      </p>
      <h2>Who sees a mark</h2>
      <p>
        You see your own ledger. Staff and admin with the read-all permission see every ledger. Staff still cannot edit
        role permissions or delete an account. Export from the export page. The queue runs from the city desk or from
        npm run jobs.
      </p>
    </article>
  );
}
