import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function bandEnabled() {
  return (await getSetting("bandEnabled", "true")) === "true";
}

export async function registrationOpen() {
  return (await getSetting("registrationOpen", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, columnName] = await Promise.all([
    getSetting("companyName", "Hourmark"),
    getSetting("supportEmail", "desk@hourmark.test"),
    getSetting("columnName", "The hour column"),
  ]);
  return { companyName, supportEmail, columnName };
}
