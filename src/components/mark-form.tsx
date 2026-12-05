"use client";

import { useActionState, useState } from "react";
import { BAND_HOURS, BAND_LABEL, bandForHour, CLINICIAN_LINE } from "@/lib/bands";
import { formatHour } from "@/lib/format";
import type { FormState, PersonOption } from "@/lib/types";
import { saveMark } from "@/server/mark-actions";

export function MarkForm({
  surface,
  people,
  canAssign,
  defaultDate,
  mark,
}: {
  surface: "desk" | "admin";
  people: PersonOption[];
  canAssign: boolean;
  defaultDate: string;
  mark?: {
    id: string;
    userId: string;
    loggedOn: string;
    clockHour: number;
    score: number;
    activity: string;
  };
}) {
  const [state, action, pending] = useActionState(saveMark, {} as FormState);
  const [hour, setHour] = useState(mark?.clockHour ?? 18);
  const [score, setScore] = useState(mark?.score ?? 0);
  const band = bandForHour(hour);

  return (
    <form action={action} className="stack">
      {state.error ? (
        <p className="flash flash-bad" role="alert">
          {state.error}
        </p>
      ) : null}
      <input type="hidden" name="surface" value={surface} />
      {mark ? <input type="hidden" name="id" value={mark.id} /> : null}
      {canAssign ? (
        <label className="field">
          Person
          <select name="ownerId" defaultValue={mark?.userId ?? people[0]?.id ?? ""}>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name} ({person.email})
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <div className="grid-2">
        <label className="field">
          Calendar day
          <input type="date" name="loggedOn" required defaultValue={mark?.loggedOn ?? defaultDate} />
        </label>
        <label className="field">
          Clock hour
          <select name="clockHour" value={hour} onChange={(event) => setHour(Number(event.target.value))}>
            {Array.from({ length: 24 }, (_, value) => (
              <option key={value} value={value}>
                {formatHour(value)} · {BAND_LABEL[bandForHour(value)]}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Score, 0 to 10
          <select name="score" value={score} onChange={(event) => setScore(Number(event.target.value))}>
            {Array.from({ length: 11 }, (_, value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Activity word
          <input name="activity" required defaultValue={mark?.activity ?? ""} maxLength={24} autoComplete="off" />
        </label>
      </div>
      <p className="soft">
        {formatHour(hour)} sits in {BAND_LABEL[band].toLowerCase()} ({BAND_HOURS[band]}).{" "}
        {score >= 9
          ? `This score stores “${CLINICIAN_LINE}”`
          : "Scores under 9 do not store a clinician line."}{" "}
        Hourmark does not prescribe pain medicine and does not name a diagnosis.
      </p>
      <button className="btn btn-copper" type="submit" disabled={pending}>
        {pending ? "Saving" : mark ? "Update the mark" : "File the mark"}
      </button>
    </form>
  );
}
