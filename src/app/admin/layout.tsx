import { ADMIN_LINKS, Mast, Toolbar } from "@/components/shells";
import { publicBrand } from "@/lib/settings";
import { requireDesk } from "@/server/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [user, brand] = await Promise.all([requireDesk(), publicBrand()]);
  return (
    <div className="sheet">
      <Mast company={brand.companyName} column="City desk" edition={user.role} />
      <hr className="rule" />
      <Toolbar items={ADMIN_LINKS} label="City desk" user={user} />
      <p className="muted small">
        {user.name} · staff cannot edit roles or delete accounts.
      </p>
      <hr className="rule-double" />
      <div id="main">{children}</div>
    </div>
  );
}
