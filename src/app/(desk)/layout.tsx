import { deskLinks, Mast, Toolbar } from "@/components/shells";
import { publicBrand } from "@/lib/settings";
import { requireUser } from "@/server/session";

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const [user, brand] = await Promise.all([requireUser(), publicBrand()]);
  return (
    <div className="sheet">
      <Mast company={brand.companyName} column="Personal ledger" edition={user.role} />
      <hr className="rule" />
      <Toolbar items={deskLinks(user)} label="Ledger" user={user} />
      <p className="muted small">
        {user.name} · {user.email}
      </p>
      <hr className="rule-double" />
      <div id="main">{children}</div>
    </div>
  );
}
