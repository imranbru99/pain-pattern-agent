"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/types";
import { cleanText } from "@/lib/validators";
import { requireUser } from "@/server/session";

export async function saveProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = cleanText(formData.get("name"), 80);
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 180);
  const password = String(formData.get("password") || "");
  if (name.length < 2) return { error: "Enter a name." };
  if (password && (password.length < 8 || password.length > 72)) {
    return { error: "A replacement password must be 8 to 72 characters." };
  }
  await prisma.user.update({
    where: { id: user.id },
    data: {
      name,
      phone,
      address,
      ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
    },
  });
  await writeAudit(user.id, "profile.update", "User", user.id, `Updated the profile for ${user.email}.`);
  revalidatePath("/profile");
  redirect("/profile?saved=1");
}

export async function saveDeskSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const notifyOnBand = formData.get("notifyOnBand") === "on";
  await prisma.user.update({ where: { id: user.id }, data: { notifyOnBand } });
  await writeAudit(user.id, "settings.personal", "User", user.id, `notifyOnBand=${notifyOnBand}.`);
  revalidatePath("/settings");
  redirect("/settings?saved=1");
}

export async function markNoticeRead(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") || "");
  await prisma.notification.updateMany({ where: { id, userId: user.id }, data: { read: true } });
  revalidatePath("/notifications");
  revalidatePath("/dashboard");
}

export async function markAllNoticesRead() {
  const user = await requireUser();
  await prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  revalidatePath("/notifications");
  revalidatePath("/dashboard");
}
