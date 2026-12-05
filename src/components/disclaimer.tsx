import { CLINICIAN_LINE, NO_MEDICINE } from "@/lib/bands";

export function Disclaimer() {
  return (
    <aside className="card">
      <p>
        <strong>{NO_MEDICINE}</strong> A score of 9 or 10 stores the line “{CLINICIAN_LINE}”
      </p>
    </aside>
  );
}
