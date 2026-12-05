import { ContactForm } from "@/components/auth-forms";
import { PageHeader, Saved } from "@/components/bits";
import { one } from "@/lib/format";
import { publicBrand } from "@/lib/settings";
import { getSessionUser } from "@/server/session";

export const metadata = { title: "Contact" };

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [params, brand, user] = await Promise.all([searchParams, publicBrand(), getSessionUser()]);
  const sent = one(params.sent) === "1";
  return (
    <article>
      <PageHeader
        kicker="Contact"
        title="Write to the desk"
        lede="The message is stored on this install for the city desk to read. Hourmark does not send email."
      />
      {sent ? (
        <p className="flash flash-ok" role="status">
          The message is filed. Nothing was emailed.
        </p>
      ) : null}
      <Saved saved={undefined} error={undefined} />
      <p>
        Desk address for the product: {brand.supportEmail}. Publisher: Imran Ahmed, me@imrandev.bd,{" "}
        <a href="https://github.com/imranbru99">github.com/imranbru99</a>.
      </p>
      <ContactForm defaults={user ? { name: user.name, email: user.email } : undefined} />
    </article>
  );
}
