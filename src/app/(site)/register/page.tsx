import Link from "next/link";
import { RegisterForm } from "@/components/auth-forms";
import { PageHeader } from "@/components/bits";
import { registrationOpen } from "@/lib/settings";

export const metadata = { title: "Register" };

export default async function RegisterPage() {
  const open = await registrationOpen();
  return (
    <article>
      <PageHeader
        kicker="Register"
        title="Open a member ledger"
        lede="A new account receives the USER role. It can read and write only its own marks."
      />
      {open ? (
        <RegisterForm />
      ) : (
        <p className="flash">Registration is closed. An admin can turn registrationOpen back on in settings.</p>
      )}
      <p>
        Already on the books? <Link href="/login">Sign in</Link>.
      </p>
    </article>
  );
}
