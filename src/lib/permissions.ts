export const PERMISSIONS = [
  {
    key: "marks.read.own",
    name: "Read own marks",
    description: "View the signed-in person scores, clock hours, activity words, and filed hour bands.",
  },
  {
    key: "marks.write.own",
    name: "Edit own marks",
    description: "Add, update, and remove the signed-in person marks.",
  },
  {
    key: "marks.read.all",
    name: "Read every ledger",
    description: "View marks and hour bands for every person on this install.",
  },
  {
    key: "marks.write.all",
    name: "Edit every ledger",
    description: "Add, update, and remove marks for any person.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update names, contact details, and role assignment.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account and its marks. Admins only.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the HOUR_BAND queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due HOUR_BAND jobs and enqueue a week.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change install settings, including the bandEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the column",
    description: "Publish and edit newspaper columns.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit price labels, quotes, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "notifications.write",
    name: "Write notices",
    description: "File an in-app notice for an account. No email is sent.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.marks",
    name: "Export every ledger",
    description: "Download a CSV of every person marks.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["marks.read.own", "marks.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}

export function isAdmin(user: { role: string }) {
  return user.role === "ADMIN";
}
