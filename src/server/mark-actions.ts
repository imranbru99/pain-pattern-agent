"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canEditMark, canWriteAll, canWriteMarks, resolveOwnerId } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { bandForHour, BAND_LABEL } from "@/lib/bands";
import { isoDate, weekStartOf } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { formatHour } from "@/lib/format";
import { enqueueHourBand } from "@/lib/jobs";
import type { FormState } from "@/lib/types";
import { parseMark } from "@/lib/validators";
import { requireUser } from "@/server/session";

function refresh() {
  revalidatePath("/dashboard");
  revalidatePath("/entries");
  revalidatePath("/band");
  revalidatePath("/severe");
  revalidatePath("/calendar");
  revalidatePath("/admin");
  revalidatePath("/admin/entries");
  revalidatePath("/admin/bands");
  revalidatePath("/admin/charts");
}

export async function saveMark(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  if (!canWriteMarks(actor)) return { error: "Your role cannot write marks." };

  const parsed = parseMark(formData);
  if (!parsed.ok) return { error: parsed.error };

  const id = String(formData.get("id") || "");
  const surface = formData.get("surface") === "admin" ? "admin" : "desk";
  const ownerId = await resolveOwnerId(actor, String(formData.get("ownerId") || ""));
  if (!ownerId) return { error: "Choose a person who has an active account." };

  const data = parsed.data;
  const summary = `${isoDate(data.loggedOn)} ${formatHour(data.clockHour)} ${BAND_LABEL[bandForHour(data.clockHour)]} score ${data.score} ${data.activity}`;

  if (id) {
    const existing = await prisma.mark.findUnique({ where: { id } });
    if (!existing) return { error: "That mark is no longer on the ledger." };
    if (!canEditMark(actor, existing.userId)) return { error: "You can edit only your own marks." };
    const userId = canWriteAll(actor) ? ownerId : existing.userId;
    await prisma.mark.update({ where: { id }, data: { ...data, userId } });
    await writeAudit(actor.id, "mark.update", "Mark", id, `Updated ${summary}.`);
    await enqueueHourBand(userId, weekStartOf(data.loggedOn), actor.id);
    if (existing.userId !== userId || isoDate(existing.loggedOn) !== isoDate(data.loggedOn)) {
      await enqueueHourBand(existing.userId, weekStartOf(existing.loggedOn), actor.id);
    }
    refresh();
    redirect(surface === "admin" ? `/admin/entries/${id}?saved=1` : `/entries/${id}?saved=1`);
  }

  const created = await prisma.mark.create({ data: { ...data, userId: ownerId } });
  await writeAudit(actor.id, "mark.create", "Mark", created.id, `Wrote ${summary}.`);
  await enqueueHourBand(ownerId, weekStartOf(data.loggedOn), actor.id);
  refresh();
  redirect(surface === "admin" ? `/admin/entries/${created.id}?saved=1` : `/entries/${created.id}?saved=1`);
}

export async function deleteMark(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const surface = formData.get("surface") === "admin" ? "admin" : "desk";
  const back = surface === "admin" ? `/admin/entries/${id}` : `/entries/${id}`;
  if (formData.get("confirm") !== "on") redirect(`${back}?error=confirm`);
  const existing = await prisma.mark.findUnique({ where: { id } });
  if (!existing) redirect(surface === "admin" ? "/admin/entries" : "/entries");
  if (!canEditMark(actor, existing.userId)) redirect("/forbidden");
  await prisma.mark.delete({ where: { id } });
  await enqueueHourBand(existing.userId, weekStartOf(existing.loggedOn), actor.id);
  await writeAudit(
    actor.id,
    "mark.delete",
    "Mark",
    id,
    `Removed ${isoDate(existing.loggedOn)} ${formatHour(existing.clockHour)} ${existing.activity}.`,
  );
  refresh();
  redirect(surface === "admin" ? "/admin/entries?saved=1" : "/entries?saved=1");
}
