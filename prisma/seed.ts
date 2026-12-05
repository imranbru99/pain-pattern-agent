import bcrypt from "bcryptjs";
import { bandForHour, clinicianNote, tallyMarks } from "../src/lib/bands";
import { addDays, isoDate, startOfDay, weekStartOf } from "../src/lib/dates";
import { prisma } from "../src/lib/db";
import { processDueJobs } from "../src/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function near(actual: number | null, expected: number, label: string) {
  assert(actual != null && Math.abs(actual - expected) < 0.001, `${label} expected ${expected}, got ${actual}`);
}

function article(blocks: string[]) {
  return blocks.join("\n\n");
}

async function main() {
  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.hourBand.deleteMany();
  await prisma.mark.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = await Promise.all(PERMISSIONS.map((item) => prisma.permission.create({ data: item })));
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full control of this Hourmark install, including role permissions, account deletion, and the bandEnabled flag.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "City desk. Edit marks, run HOUR_BAND, and keep the column. Cannot edit roles or delete accounts.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Personal ledger. Log your own score, clock hour, and activity word, and read your own hour bands.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => !excluded.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => userKeys.has(permission.key))
      .map((permission) => ({ roleId: userRole.id, permissionId: permission.id })),
  });

  const staffPerms = await prisma.role.findUniqueOrThrow({
    where: { name: "STAFF" },
    include: { permissions: { include: { permission: true } } },
  });
  const staffKeys = staffPerms.permissions.map((row) => row.permission.key);
  assert(!staffKeys.includes("users.delete"), "Staff must not hold users.delete.");
  assert(!staffKeys.includes("roles.write"), "Staff must not hold roles.write.");
  assert(staffKeys.includes("jobs.process"), "Staff should be able to run HOUR_BAND.");

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@hourmark.test",
      passwordHash: adminHash,
      name: "Ada Quinn",
      phone: "01904 000 221",
      address: "1 Coppergate, York",
      roleId: adminRole.id,
    },
  });
  const staff = await prisma.user.create({
    data: {
      email: "staff@hourmark.test",
      passwordHash: staffHash,
      name: "Lewis Hart",
      phone: "01904 000 226",
      address: "6 Coppergate, York",
      roleId: staffRole.id,
    },
  });
  const member = await prisma.user.create({
    data: {
      email: "user@hourmark.test",
      passwordHash: userHash,
      name: "Mina Cho",
      phone: "01904 000 240",
      address: "14 Fossgate, York",
      roleId: userRole.id,
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Hourmark" },
      { key: "supportEmail", value: "desk@hourmark.test" },
      { key: "columnName", value: "The hour column" },
      { key: "bandEnabled", value: "true" },
      { key: "registrationOpen", value: "true" },
    ],
  });

  const today = startOfDay(new Date());
  const monday = weekStartOf(today);
  const available = Math.round((today.getTime() - monday.getTime()) / 86400000) + 1;
  assert(available >= 1 && available <= 7, "The current week did not yield a usable day count.");

  const memberLines = [
    { clockHour: 7, score: 2, activity: "reading" },
    { clockHour: 13, score: 4, activity: "lifting" },
    { clockHour: 9, score: 3, activity: "commute" },
    { clockHour: 18, score: 6, activity: "dishes" },
    { clockHour: 11, score: 4, activity: "typing" },
    { clockHour: 23, score: 1, activity: "reading" },
    { clockHour: 15, score: 5, activity: "walking" },
    { clockHour: 19, score: 7, activity: "sitting" },
    { clockHour: 20, score: 9, activity: "stairs" },
    { clockHour: 2, score: 2, activity: "turning" },
  ];

  const expected = tallyMarks(memberLines);
  assert(expected.winningBand === "evening", `Worked tally should file evening, got ${expected.winningBand}.`);
  near(expected.morningAvg, 3, "morning");
  near(expected.afternoonAvg, 4.5, "afternoon");
  near(expected.eveningAvg, 7.33, "evening");
  near(expected.nightAvg, 1.5, "night");
  assert(expected.morningCount === 3 && expected.afternoonCount === 2 && expected.eveningCount === 3 && expected.nightCount === 2, "Band counts did not match the worked week.");
  assert(expected.severeCount === 1, "The worked week should contain one score of 9 or 10.");
  assert(expected.eveningAvg != null && expected.afternoonAvg != null && expected.eveningAvg > expected.afternoonAvg, "Evening must beat afternoon.");
  assert(expected.eveningAvg != null && expected.morningAvg != null && expected.eveningAvg > expected.morningAvg, "Evening must beat morning.");
  assert(expected.eveningAvg != null && expected.nightAvg != null && expected.eveningAvg > expected.nightAvg, "Evening must beat night.");

  const withPrior = tallyMarks([...memberLines, { clockHour: 8, score: 8 }]);
  near(withPrior.morningAvg, 4.25, "morning-if-prior-included");
  assert(withPrior.morningCount === 4, "Including the prior week would make four morning marks.");

  const boundaries: Array<[number, string]> = [
    [0, "night"],
    [4, "night"],
    [5, "morning"],
    [11, "morning"],
    [12, "afternoon"],
    [16, "afternoon"],
    [17, "evening"],
    [21, "evening"],
    [22, "night"],
    [23, "night"],
  ];
  for (const [hour, band] of boundaries) {
    assert(bandForHour(hour) === band, `Hour ${hour} should be ${band}.`);
  }

  for (const [index, line] of memberLines.entries()) {
    await prisma.mark.create({
      data: {
        userId: member.id,
        score: line.score,
        clockHour: line.clockHour,
        activity: line.activity,
        clinicianNote: clinicianNote(line.score),
        loggedOn: addDays(monday, index % available),
      },
    });
  }
  await prisma.mark.create({
    data: {
      userId: member.id,
      score: 8,
      clockHour: 8,
      activity: "hauling",
      clinicianNote: "",
      loggedOn: addDays(monday, -7),
    },
  });
  await prisma.mark.create({
    data: {
      userId: staff.id,
      score: 5,
      clockHour: 14,
      activity: "filing",
      clinicianNote: clinicianNote(5),
      loggedOn: addDays(monday, 0),
    },
  });
  await prisma.mark.create({
    data: {
      userId: staff.id,
      score: 3,
      clockHour: 18,
      activity: "editing",
      clinicianNote: clinicianNote(3),
      loggedOn: addDays(monday, Math.min(1, available - 1)),
    },
  });

  const severeRows = await prisma.mark.findMany({ where: { score: { gte: 9 } } });
  assert(severeRows.length === 1, `Expected one score of 9 or 10, found ${severeRows.length}.`);
  assert(severeRows[0]?.score === 9, "The severe score must be 9.");
  assert(severeRows[0]?.clockHour === 20, "The score of 9 must sit at hour 20.");
  assert(severeRows[0]?.activity === "stairs", "The score of 9 must use the activity stairs.");
  assert(severeRows[0]?.clinicianNote === "Contact your clinician.", "A score of 9 must store Contact your clinician.");
  assert(bandForHour(severeRows[0]?.clockHour ?? -1) === "evening", "Hour 20 must be evening.");

  await prisma.setting.update({ where: { key: "bandEnabled" }, data: { value: "false" } });
  await prisma.job.create({
    data: {
      type: "HOUR_BAND",
      payload: JSON.stringify({ userId: member.id, weekStart: isoDate(monday) }),
      status: "pending",
      createdById: admin.id,
    },
  });
  await processDueJobs();
  const skippedCount = await prisma.hourBand.count({ where: { userId: member.id } });
  assert(skippedCount === 0, "bandEnabled off must not write an hour band.");
  const skipJob = await prisma.job.findFirst({
    where: { type: "HOUR_BAND", status: "completed", payload: { contains: member.id } },
    orderBy: { createdAt: "desc" },
  });
  assert(skipJob?.result.includes("bandEnabled is off"), "Skip result must name bandEnabled.");
  assert(skipJob?.result.includes("not written or changed"), "Skip result must say the band was not written.");

  await prisma.setting.update({ where: { key: "bandEnabled" }, data: { value: "true" } });
  await prisma.job.createMany({
    data: [
      {
        type: "HOUR_BAND",
        payload: JSON.stringify({ userId: member.id, weekStart: isoDate(monday) }),
        status: "pending",
        createdById: admin.id,
      },
      {
        type: "HOUR_BAND",
        payload: JSON.stringify({ userId: staff.id, weekStart: isoDate(monday) }),
        status: "pending",
        createdById: admin.id,
      },
    ],
  });
  await processDueJobs();

  const band = await prisma.hourBand.findUnique({
    where: { userId_weekStart: { userId: member.id, weekStart: monday } },
  });
  assert(band, "Seed expected a filed hour band for the member.");
  assert(band.winningBand === "evening", `Expected evening, got ${band.winningBand}.`);
  near(band.morningAvg, 3, "filed morning");
  near(band.afternoonAvg, 4.5, "filed afternoon");
  near(band.eveningAvg, 7.33, "filed evening");
  near(band.nightAvg, 1.5, "filed night");
  assert(band.morningCount === 3, "Prior-week morning mark must stay outside this week.");
  assert(band.eveningCount === 3 && band.severeCount === 1 && band.entryCount === 10, "Filed counts did not match the worked week.");
  assert(band.detail.includes("Evening has the highest average (7.33)"), band.detail);
  assert(band.detail.includes("Morning 3.00 (3)"), band.detail);
  assert(band.detail.includes("Contact your clinician."), "The filed band must repeat the clinician line.");
  assert(band.detail.includes("does not prescribe pain medicine"), "The filing must refuse a prescription.");
  assert(band.detail.includes("does not name a diagnosis"), "The filing must refuse a diagnosis.");

  const staffBand = await prisma.hourBand.findUnique({
    where: { userId_weekStart: { userId: staff.id, weekStart: monday } },
  });
  assert(staffBand?.winningBand === "afternoon", "Staff week should file afternoon.");
  near(staffBand?.afternoonAvg ?? null, 5, "staff afternoon");
  near(staffBand?.eveningAvg ?? null, 3, "staff evening");
  assert(staffBand?.morningAvg == null && staffBand?.nightAvg == null, "Staff blank bands must stay null.");
  assert(staffBand?.severeCount === 0, "Staff week has no score of 9 or 10.");

  const filedAt = band.updatedAt.getTime();
  await prisma.setting.update({ where: { key: "bandEnabled" }, data: { value: "false" } });
  await prisma.job.create({
    data: {
      type: "HOUR_BAND",
      payload: JSON.stringify({ userId: member.id, weekStart: isoDate(monday) }),
      status: "pending",
      createdById: admin.id,
    },
  });
  await processDueJobs();
  const untouched = await prisma.hourBand.findUnique({
    where: { userId_weekStart: { userId: member.id, weekStart: monday } },
  });
  assert(untouched, "The filed band should still exist after a skip.");
  assert(untouched.updatedAt.getTime() === filedAt, "bandEnabled off must not rewrite the band.");
  assert(untouched.winningBand === "evening" && untouched.detail === band.detail, "Skip changed the filed evening band.");

  await prisma.setting.update({ where: { key: "bandEnabled" }, data: { value: "true" } });
  const flag = await prisma.setting.findUniqueOrThrow({ where: { key: "bandEnabled" } });
  assert(flag.value === "true", "Seed should leave bandEnabled on.");

  const memberNotes = await prisma.notification.findMany({ where: { userId: member.id } });
  assert(
    memberNotes.some((note) => note.body.includes("Contact your clinician.") && note.title.includes("Evening")),
    "The member should be notified that evening was filed and that a clinician should be contacted.",
  );

  await prisma.notification.create({
    data: {
      userId: member.id,
      title: "The column is open",
      body: "Log a score, a clock hour, and one activity word. HOUR_BAND files the part of the day with the highest average. A score of 9 or 10 stores Contact your clinician. Hourmark does not prescribe pain medicine and does not name a diagnosis.",
    },
  });
  await prisma.notification.create({
    data: {
      userId: admin.id,
      title: "Queue ready",
      body: "HOUR_BAND is on the jobs desk. bandEnabled is on. A skip, when the flag is off, leaves a filed band untouched.",
    },
  });

  await prisma.blogPost.create({
    data: {
      slug: "evening-holds-the-highest-average",
      title: "Evening holds the highest average",
      excerpt: "A worked week files evening at 7.33, above afternoon 4.50, morning 3.00, and night 1.50.",
      authorName: "Ada Quinn",
      published: true,
      publishedAt: addDays(today, -2),
      content: article([
        "HOUR_BAND does not ask which hour was busiest. It asks which part of the day has the highest average score in the Monday week.",
        "Morning scores of 2, 3, and 4 average 3.00. Afternoon scores of 4 and 5 average 4.50. Evening scores of 6, 7, and 9 average 7.33. Night scores of 1 and 2 average 1.50. Evening is the filing.",
        "The 9 is one mark among three evening marks. It does not win the band by itself. It does store the line Contact your clinician.",
        "A morning 8 from the previous week is ignored. If it were folded in, morning would be 4.25 across four marks. The job keeps morning at 3.00 across three.",
        "Hourmark does not prescribe pain medicine and does not name a diagnosis.",
      ]),
    },
  });
  await prisma.blogPost.create({
    data: {
      slug: "a-clock-hour-is-the-whole-record",
      title: "A clock hour is the whole record",
      excerpt: "The column keeps a score, an hour, and one activity word. It does not keep a body map.",
      authorName: "Lewis Hart",
      published: true,
      publishedAt: addDays(today, -6),
      content: article([
        "People sometimes want a diary that points at a place on the body. Hourmark does not. The place in this ledger is a place in the day.",
        "Night is 22:00 through 04:00, wrapping midnight. Morning starts at 05:00 and runs to 11:00. Afternoon is 12:00 to 16:00. Evening is 17:00 to 21:00.",
        "The activity word is one word. Stairs, typing, commute, dishes. It labels what you were doing. It is not a condition and it is not a medicine.",
        "## What the job files",
        "After the queue runs, the week holds one winning band and four averages. Bands with no marks stay blank and cannot win.",
      ]),
    },
  });
  await prisma.blogPost.create({
    data: {
      slug: "what-a-nine-stores",
      title: "What a nine stores",
      excerpt: "A score of 9 or 10 stores one sentence: Contact your clinician.",
      authorName: "Ada Quinn",
      published: true,
      publishedAt: addDays(today, -12),
      content: article([
        "The severe list is not a treatment plan. It is the set of marks whose score is 9 or 10.",
        "Each of those marks stores the exact sentence Contact your clinician. Lower scores store an empty clinician line.",
        "The sentence does not name a drug, a dose, or a diagnosis. If you need care, the reminder is to speak with your own clinician.",
        "When bandEnabled is off, HOUR_BAND still refuses to invent a new reading. It skips, and the band already on the page stays as it was.",
      ]),
    },
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Ruth Adeyemi",
        role: "Night-shift baker",
        quote: "I stopped guessing which part of the day was heavier. The column just files the average.",
        sortOrder: 1,
      },
      {
        name: "Owen Blake",
        role: "Copy editor",
        quote: "The activity word is one word. That limit keeps the column honest.",
        sortOrder: 2,
      },
      {
        name: "Priya Raman",
        role: "Archivist",
        quote: "Evening kept winning on my sheet, so I took the nine to my clinician.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Folio",
        price: "Complimentary",
        period: "Personal ledger",
        description: "A member account, your own marks, the filed band, and a CSV of your rows.",
        features: "Own marks\nHour band for your week\nCSV of your ledger",
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "City desk",
        price: "Quoted",
        period: "Staff tools",
        description: "The queue, the charts, and the column. The price is a label, not a charge.",
        features: "HOUR_BAND queue\nCharts for the week\nNo checkout",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Archive",
        price: "On request",
        period: "Admin column",
        description: "Roles, audit, and the bandEnabled flag. Ask the desk. Nothing is billed here.",
        features: "Role permissions\nAudit log\nbandEnabled flag",
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });

  await prisma.contactMessage.createMany({
    data: [
      {
        name: "Ruth Adeyemi",
        email: "ruth@example.com",
        subject: "Evening column",
        message: "Does a nine inside the evening band store the clinician line, or does the band page replace it with advice?",
      },
      {
        name: "Owen Blake",
        email: "owen@example.com",
        subject: "Activity word",
        message: "Can the activity be two words, or does the form keep me to a single word such as stairs?",
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      {
        name: "Masthead wordmark",
        path: "column/masthead",
        mime: "text/plain",
        note: "The word Hourmark set in the column face, with a copper double rule under the dateline. Named here, not uploaded.",
      },
      {
        name: "Copper hairline",
        path: "column/hairline",
        mime: "image/svg+xml",
        note: "A one-pixel copper rule used between stories. The register stores the name only.",
      },
      {
        name: "Hour glyph",
        path: "column/hour-glyph",
        mime: "image/svg+xml",
        note: "The copper horizontal used on the app icon against ink black.",
      },
    ],
  });

  console.log("SEED OK");
  console.log(`Week of ${isoDate(monday)} for ${member.email}`);
  console.log("morning 3.00 (3), afternoon 4.50 (2), evening 7.33 (3), night 1.50 (2)");
  console.log("winning band: evening");
  console.log("score 9 at 20:00 activity stairs stores: Contact your clinician.");
  console.log("prior-week morning 8 was excluded (morning stayed 3.00 across 3, not 4.25 across 4)");
  console.log("bandEnabled off wrote nothing, then did not rewrite the filed evening band");
  console.log(`staff week winner: ${staffBand?.winningBand} afternoon 5.00 evening 3.00`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
