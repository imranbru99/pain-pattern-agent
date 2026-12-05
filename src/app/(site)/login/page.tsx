import Link from "next/link";
import { LoginForm } from "@/components/auth-forms";
import { PageHeader } from "@/components/bits";
import { one } from "@/lib/format";
import { safeNext } from "@/lib/validators";

export const metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const next = safeNext(one(params.next));
  return (
    <article>
      <PageHeader
        kicker="Sign in"
        title="Open your ledger"
        lede="The session is an httpOnly cookie signed with HS256. It is not readable by page scripts."
      />
      <LoginForm next={next} />
      <h2>Desk copy accounts</h2>
      <ul className="plain">
        <li>admin@hourmark.test · Admin12345!</li>
        <li>staff@hourmark.test · Staff12345!</li>
        <li>user@hourmark.test · User12345!</li>
      </ul>
      <p>
        Need a ledger? <Link href="/register">Register</Link>.
      </p>
    </article>
  );
}
