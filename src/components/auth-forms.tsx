"use client";

import { useActionState } from "react";
import type { FormState } from "@/lib/types";
import { login, register } from "@/server/auth-actions";
import { sendMessage } from "@/server/contact-actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, {} as FormState);
  return (
    <form action={action} className="stack">
      {state.error ? (
        <p className="flash flash-bad" role="alert">
          {state.error}
        </p>
      ) : null}
      <input type="hidden" name="next" value={next} />
      <label className="field">
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label className="field">
        Password
        <input name="password" type="password" autoComplete="current-password" required minLength={8} />
      </label>
      <button className="btn btn-copper" type="submit" disabled={pending}>
        {pending ? "Signing in" : "Sign in"}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, {} as FormState);
  return (
    <form action={action} className="stack">
      {state.error ? (
        <p className="flash flash-bad" role="alert">
          {state.error}
        </p>
      ) : null}
      <label className="field">
        Name
        <input name="name" required minLength={2} autoComplete="name" />
      </label>
      <label className="field">
        Email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label className="field">
        Password
        <input name="password" type="password" required minLength={8} autoComplete="new-password" />
      </label>
      <button className="btn btn-copper" type="submit" disabled={pending}>
        {pending ? "Opening" : "Open a ledger"}
      </button>
    </form>
  );
}

export function ContactForm({ defaults }: { defaults?: { name: string; email: string } }) {
  const [state, action, pending] = useActionState(sendMessage, {} as FormState);
  return (
    <form action={action} className="stack">
      {state.error ? (
        <p className="flash flash-bad" role="alert">
          {state.error}
        </p>
      ) : null}
      <label className="field">
        Name
        <input name="name" required defaultValue={defaults?.name ?? ""} />
      </label>
      <label className="field">
        Email
        <input name="email" type="email" required defaultValue={defaults?.email ?? ""} />
      </label>
      <label className="field">
        Subject
        <input name="subject" required />
      </label>
      <label className="field">
        Message
        <textarea name="message" required minLength={12} />
      </label>
      <button className="btn btn-copper" type="submit" disabled={pending}>
        {pending ? "Filing" : "File the message"}
      </button>
    </form>
  );
}
