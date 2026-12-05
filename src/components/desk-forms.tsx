"use client";

import { useActionState } from "react";
import type { FormState, SessionUser } from "@/lib/types";
import { saveDeskSettings, saveProfile } from "@/server/account-actions";

export function ProfileForm({ user }: { user: SessionUser }) {
  const [state, action, pending] = useActionState(saveProfile, {} as FormState);
  return (
    <form action={action} className="stack">
      {state.error ? (
        <p className="flash flash-bad" role="alert">
          {state.error}
        </p>
      ) : null}
      <label className="field">
        Name
        <input name="name" required defaultValue={user.name} />
      </label>
      <label className="field">
        Phone
        <input name="phone" defaultValue={user.phone} />
      </label>
      <label className="field">
        Address
        <input name="address" defaultValue={user.address} />
      </label>
      <label className="field">
        Replacement password
        <input name="password" type="password" autoComplete="new-password" minLength={8} />
      </label>
      <p className="muted small">Leave the password blank to keep the current one. Email stays {user.email}.</p>
      <button className="btn btn-copper" type="submit" disabled={pending}>
        {pending ? "Saving" : "Save profile"}
      </button>
    </form>
  );
}

export function DeskSettingsForm({ notifyOnBand }: { notifyOnBand: boolean }) {
  const [state, action, pending] = useActionState(saveDeskSettings, {} as FormState);
  return (
    <form action={action} className="stack">
      {state.error ? (
        <p className="flash flash-bad" role="alert">
          {state.error}
        </p>
      ) : null}
      <label className="check">
        <input type="checkbox" name="notifyOnBand" defaultChecked={notifyOnBand} />
        <span>File an in-app notice when HOUR_BAND writes a new band for this account.</span>
      </label>
      <button className="btn btn-copper" type="submit" disabled={pending}>
        {pending ? "Saving" : "Save settings"}
      </button>
    </form>
  );
}
