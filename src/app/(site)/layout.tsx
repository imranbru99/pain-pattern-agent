import { Colophon, Mast, Toolbar, siteLinks } from "@/components/shells";
import { publicBrand } from "@/lib/settings";
import { getSessionUser } from "@/server/session";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [brand, user] = await Promise.all([publicBrand(), getSessionUser()]);
  return (
    <div className="sheet">
      <Mast company={brand.companyName} column={brand.columnName} edition="Vol. I · Clock hours" />
      <hr className="rule" />
      <Toolbar items={siteLinks(user)} label="Public" user={user} />
      {user ? (
        <p className="muted small">
          Signed in as {user.name} · {user.role}
        </p>
      ) : null}
      <hr className="rule-double" />
      <div id="main">{children}</div>
      <Colophon supportEmail={brand.supportEmail} />
    </div>
  );
}
