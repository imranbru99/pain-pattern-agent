import Link from "next/link";
import { PageHeader } from "@/components/bits";
import { BAND_HOURS, BAND_LABEL, BANDS, hoursForBand } from "@/lib/bands";
import { formatHour } from "@/lib/format";

export const metadata = { title: "Clock bands" };

export default function BandsPage() {
  return (
    <article>
      <PageHeader
        kicker="Four bands"
        title="The day is cut on the clock, not on a body chart"
        lede="HOUR_BAND only compares these four windows. A mark belongs to exactly one of them."
      />
      {BANDS.map((band) => (
        <section key={band} className="card">
          <p className="kicker">{BAND_HOURS[band]}</p>
          <h2>{BAND_LABEL[band]}</h2>
          <p className="mono small">{hoursForBand(band).map((hour) => formatHour(hour)).join("  ")}</p>
          <p>
            {band === "night"
              ? "Night is the only band that crosses midnight. 23:00 and 02:00 are averaged together when they fall in the same Monday-to-Sunday week."
              : `${BAND_LABEL[band]} is a continuous run of hours. The average uses only marks whose clock hour is in this list.`}
          </p>
        </section>
      ))}
      <p>
        The winner is the highest average, not the busiest band and not the single highest score. A lone 9 can lose to
        a band whose marks sit higher on average. The 9 is still stored with “Contact your clinician.” Read the{" "}
        <Link href="/how-it-works">method</Link> for the rounding and the tie rule.
      </p>
    </article>
  );
}
