import { NextResponse } from "next/server";
import { canViewMark } from "@/lib/access";
import { bandForHour } from "@/lib/bands";
import { toCsv } from "@/lib/csv";
import { isoDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required", { status: 401 });
  const url = new URL(request.url);
  const scope = url.searchParams.get("scope") || "own";
  const where: { userId?: string } = {};
  if (scope === "all") {
    if (!can(user, "export.marks") && !can(user, "marks.read.all")) {
      return new NextResponse("Not allowed", { status: 403 });
    }
  } else {
    where.userId = user.id;
  }
  const rows = await prisma.mark.findMany({
    where,
    include: { user: { select: { name: true, email: true } } },
    orderBy: [{ loggedOn: "desc" }, { clockHour: "desc" }],
  });
  const visible = rows.filter((row) => canViewMark(user, row.userId));
  const csv = toCsv([
    ["date", "clock_hour", "band", "score", "activity", "clinician_note", "person", "email"],
    ...visible.map((row) => [
      isoDate(row.loggedOn),
      row.clockHour,
      bandForHour(row.clockHour),
      row.score,
      row.activity,
      row.clinicianNote,
      row.user.name,
      row.user.email,
    ]),
  ]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="hourmark-marks.csv"',
    },
  });
}
