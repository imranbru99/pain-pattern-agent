import { clinicianNote } from "@/lib/bands";
import { isFutureDay, isoDate, parseDay } from "@/lib/dates";

export type MarkInput = {
  loggedOn: Date;
  clockHour: number;
  score: number;
  activity: string;
  clinicianNote: string;
};

export function parseMark(formData: FormData): { ok: true; data: MarkInput } | { ok: false; error: string } {
  const loggedOn = parseDay(String(formData.get("loggedOn") || ""));
  const hourRaw = String(formData.get("clockHour") ?? "").trim();
  const scoreRaw = String(formData.get("score") ?? "").trim();
  const activity = String(formData.get("activity") || "").trim().toLowerCase();

  if (!loggedOn) return { ok: false, error: "Enter the calendar day for this mark." };
  if (isFutureDay(loggedOn)) return { ok: false, error: "The day cannot be in the future." };
  if (!/^\d+$/.test(hourRaw)) return { ok: false, error: "Choose a clock hour from 0 to 23." };
  const clockHour = Number(hourRaw);
  if (clockHour < 0 || clockHour > 23) return { ok: false, error: "Choose a clock hour from 0 to 23." };
  if (!/^\d+$/.test(scoreRaw)) return { ok: false, error: "The score is a whole number from 0 to 10." };
  const score = Number(scoreRaw);
  if (score < 0 || score > 10) return { ok: false, error: "The score is a whole number from 0 to 10." };
  if (!/^[a-z][a-z'-]{1,23}$/.test(activity)) {
    return { ok: false, error: "The activity is one word, letters only, two to twenty-four characters." };
  }

  return { ok: true, data: { loggedOn, clockHour, score, activity, clinicianNote: clinicianNote(score) } };
}

export function cleanEmail(value: FormDataEntryValue | null) {
  return String(value || "").trim().toLowerCase();
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

export function cleanText(value: FormDataEntryValue | null, max: number) {
  return String(value || "").trim().slice(0, max);
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "column";
}

export function safeNext(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return "/dashboard";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/dashboard";
  return value;
}

export function entryDateValue(date: Date) {
  return isoDate(date);
}
