import { PageHeader } from "@/components/bits";
import { CLINICIAN_LINE, NO_MEDICINE } from "@/lib/bands";

export const metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <article className="prose">
      <PageHeader
        kicker="Disclaimer"
        title="A diary of hours, not care"
        lede={NO_MEDICINE}
      />
      <p>
        Hourmark does not diagnose pain, name a condition, or recommend a medicine. It does not decide whether a score
        is safe, urgent, or expected. The only automatic sentence attached to a high score is “{CLINICIAN_LINE}”
      </p>
      <p>
        Contact a clinician for medical questions. If you think you need emergency care, use your local emergency
        number. This column will not place that call and will not tell you which medicine to take.
      </p>
      <p>
        Averages can move when you add or remove a mark and then run HOUR_BAND. An old week is not mixed into the
        current week. A skipped job, when bandEnabled is off, leaves the last filed band as it was. Neither outcome is
        a clinical conclusion.
      </p>
      <p>
        Activity words are your labels. The software does not interpret them as symptoms or as a treatment history.
      </p>
    </article>
  );
}
