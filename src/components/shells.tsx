import Link from "next/link";
import { logout } from "@/server/auth-actions";
import { Nav, type NavItem } from "@/components/nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { formatDay } from "@/lib/format";
import type { SessionUser } from "@/lib/types";

export function Mast({
  company,
  column,
  edition,
}: {
  company: string;
  column: string;
  edition: string;
}) {
  return (
    <header className="mast">
      <p className="mast-sub">{column}</p>
      <p className="mast-title">{company}</p>
      <div className="dateline">
        <span>{formatDay(new Date())}</span>
        <span>{edition}</span>
      </div>
    </header>
  );
}

export function Toolbar({ items, label, user }: { items: NavItem[]; label: string; user: SessionUser | null }) {
  return (
    <div className="toolbar">
      <Nav items={items} label={label} />
      <div className="row">
        <ThemeToggle />
        {user ? (
          <form action={logout}>
            <button className="btn btn-ghost" type="submit">
              Sign out
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
}

export function Colophon({ supportEmail }: { supportEmail: string }) {
  return (
    <footer className="colophon">
      <p>
        Hourmark files the part of the day with the highest average. It does not prescribe pain medicine and it does not
        name a diagnosis. A score of 9 or 10 stores “Contact your clinician.”
      </p>
      <p className="muted">
        Desk {supportEmail}. Messages stay on this install.{" "}
        <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link> · <Link href="/disclaimer">Disclaimer</Link> ·{" "}
        <Link href="/accessibility">Accessibility</Link>
      </p>
      <p className="muted">
        Imran Ahmed · <a href="mailto:me@imrandev.bd">me@imrandev.bd</a> ·{" "}
        <a href="https://github.com/imranbru99">github.com/imranbru99</a>
      </p>
    </footer>
  );
}

export const SITE_LINKS: NavItem[] = [
  { href: "/", label: "Front", exact: true },
  { href: "/about", label: "About" },
  { href: "/how-it-works", label: "Method" },
  { href: "/features", label: "Features" },
  { href: "/bands", label: "Bands" },
  { href: "/pricing", label: "Prices" },
  { href: "/blog", label: "Column" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export function siteLinks(user: SessionUser | null): NavItem[] {
  const items = [...SITE_LINKS];
  if (user) {
    items.push({ href: "/dashboard", label: "Ledger", exact: true });
    if (user.role === "ADMIN" || user.role === "STAFF") {
      items.push({ href: "/admin", label: "City desk", exact: true });
    }
  } else {
    items.push({ href: "/login", label: "Sign in" });
    items.push({ href: "/register", label: "Register" });
  }
  return items;
}

export const DESK_LINKS: NavItem[] = [
  { href: "/dashboard", label: "Ledger", exact: true },
  { href: "/entries", label: "Marks" },
  { href: "/band", label: "Band", exact: true },
  { href: "/severe", label: "Severe" },
  { href: "/calendar", label: "Calendar" },
  { href: "/export", label: "Export" },
  { href: "/guide", label: "Guide" },
  { href: "/notifications", label: "Notices" },
  { href: "/profile", label: "Profile" },
  { href: "/settings", label: "Settings" },
  { href: "/", label: "Front", exact: true },
];

export function deskLinks(user: SessionUser): NavItem[] {
  const items = [...DESK_LINKS];
  if (user.role === "ADMIN" || user.role === "STAFF") {
    items.push({ href: "/admin", label: "City desk", exact: true });
  }
  return items;
}

export const ADMIN_LINKS: NavItem[] = [
  { href: "/admin", label: "Metrics", exact: true },
  { href: "/admin/charts", label: "Charts" },
  { href: "/admin/entries", label: "Marks" },
  { href: "/admin/bands", label: "Bands" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/roles", label: "Roles" },
  { href: "/admin/permissions", label: "Permissions" },
  { href: "/admin/audit", label: "Audit" },
  { href: "/admin/jobs", label: "Jobs" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/blog", label: "Column" },
  { href: "/admin/contacts", label: "Contacts" },
  { href: "/admin/testimonials", label: "Quotes" },
  { href: "/admin/pricing", label: "Prices" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/notifications", label: "Notices" },
  { href: "/dashboard", label: "Ledger", exact: true },
];
