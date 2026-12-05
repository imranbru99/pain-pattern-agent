import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";

export function seesAllMarks(user: SessionUser) {
  return can(user, "marks.read.all");
}

export function canWriteAll(user: SessionUser) {
  return can(user, "marks.write.all");
}

export function canWriteMarks(user: SessionUser) {
  return can(user, "marks.write.own") || can(user, "marks.write.all");
}

export function canReadMarks(user: SessionUser) {
  return can(user, "marks.read.own") || can(user, "marks.read.all");
}

export function markWhere(user: SessionUser): Prisma.MarkWhereInput {
  return seesAllMarks(user) ? {} : { userId: user.id };
}

export function bandWhere(user: SessionUser): Prisma.HourBandWhereInput {
  return seesAllMarks(user) ? {} : { userId: user.id };
}

export function canEditMark(user: SessionUser, ownerId: string) {
  if (canWriteAll(user)) return true;
  return can(user, "marks.write.own") && user.id === ownerId;
}

export function canViewMark(user: SessionUser, ownerId: string) {
  if (seesAllMarks(user)) return true;
  return can(user, "marks.read.own") && user.id === ownerId;
}

export async function resolveOwnerId(actor: SessionUser, requested: string) {
  if (!canWriteAll(actor)) return actor.id;
  const id = requested || actor.id;
  const owner = await prisma.user.findFirst({ where: { id, active: true } });
  return owner?.id ?? null;
}

export async function activePeople() {
  return prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
}
