import { BANDS, BAND_LABEL, BAND_HOURS } from "@/lib/bands";
import { formatHour } from "@/lib/format";

export function MarkFilters({
  action,
  values,
}: {
  action: string;
  values: { from: string; to: string; hour: string; band: string; min: string; activity: string };
}) {
  return (
    <form className="stack" method="get" action={action}>
      <div className="grid-2">
        <label className="field">
          From
          <input type="date" name="from" defaultValue={values.from} />
        </label>
        <label className="field">
          To
          <input type="date" name="to" defaultValue={values.to} />
        </label>
        <label className="field">
          Clock hour
          <select name="hour" defaultValue={values.hour}>
            <option value="">Any hour</option>
            {Array.from({ length: 24 }, (_, hour) => (
              <option key={hour} value={hour}>
                {formatHour(hour)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Band
          <select name="band" defaultValue={values.band}>
            <option value="">Any band</option>
            {BANDS.map((band) => (
              <option key={band} value={band}>
                {BAND_LABEL[band]} {BAND_HOURS[band]}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Minimum score
          <select name="min" defaultValue={values.min}>
            <option value="">Any score</option>
            {Array.from({ length: 11 }, (_, score) => (
              <option key={score} value={score}>
                {score}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Activity word
          <input name="activity" defaultValue={values.activity} maxLength={24} />
        </label>
      </div>
      <div className="row">
        <button className="btn btn-copper" type="submit">
          Apply filters
        </button>
        <a className="btn btn-ghost" href={action}>
          Clear
        </a>
      </div>
    </form>
  );
}
