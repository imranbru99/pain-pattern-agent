"use client";

import { useActionState } from "react";
import type { FormState } from "@/lib/types";
import { savePost, saveUser } from "@/server/admin-actions";

export function UserForm({
  roles,
  user,
}: {
  roles: Array<{ id: string; name: string }>;
  user?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    roleId: string;
    active: boolean;
    notifyOnBand: boolean;
  };
}) {
  const [state, action, pending] = useActionState(saveUser, {} as FormState);
  return (
    <form action={action} className="stack">
      {state.error ? (
        <p className="flash flash-bad" role="alert">
          {state.error}
        </p>
      ) : null}
      {user ? <input type="hidden" name="id" value={user.id} /> : null}
      <label className="field">
        Name
        <input name="name" required defaultValue={user?.name ?? ""} />
      </label>
      <label className="field">
        Email
        <input name="email" type="email" required defaultValue={user?.email ?? ""} />
      </label>
      <div className="grid-2">
        <label className="field">
          Phone
          <input name="phone" defaultValue={user?.phone ?? ""} />
        </label>
        <label className="field">
          Address
          <input name="address" defaultValue={user?.address ?? ""} />
        </label>
      </div>
      <label className="field">
        Role
        <select name="roleId" defaultValue={user?.roleId ?? roles.find((role) => role.name === "USER")?.id ?? ""}>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        {user ? "Replacement password" : "Password"}
        <input name="password" type="password" autoComplete="new-password" minLength={user ? undefined : 8} />
      </label>
      <label className="check">
        <input type="checkbox" name="active" defaultChecked={user?.active ?? true} />
        <span>Account is active and may sign in.</span>
      </label>
      <label className="check">
        <input type="checkbox" name="notifyOnBand" defaultChecked={user?.notifyOnBand ?? true} />
        <span>Send an in-app notice when a band is filed.</span>
      </label>
      <p className="muted small">Staff cannot assign the admin role, edit an admin, edit role permissions, or delete an account.</p>
      <button className="btn btn-copper" type="submit" disabled={pending}>
        {pending ? "Saving" : user ? "Save account" : "Create account"}
      </button>
    </form>
  );
}

export function BlogForm({
  post,
  defaultAuthor,
}: {
  defaultAuthor: string;
  post?: {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    authorName: string;
    published: boolean;
  };
}) {
  const [state, action, pending] = useActionState(savePost, {} as FormState);
  return (
    <form action={action} className="stack">
      {state.error ? (
        <p className="flash flash-bad" role="alert">
          {state.error}
        </p>
      ) : null}
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <label className="field">
        Title
        <input name="title" required defaultValue={post?.title ?? ""} />
      </label>
      <label className="field">
        Slug
        <input name="slug" defaultValue={post?.slug ?? ""} placeholder="filled from the title if blank" />
      </label>
      <label className="field">
        Excerpt
        <textarea name="excerpt" required defaultValue={post?.excerpt ?? ""} />
      </label>
      <label className="field">
        Column
        <textarea name="content" required defaultValue={post?.content ?? ""} />
      </label>
      <label className="field">
        Author
        <input name="authorName" required defaultValue={post?.authorName ?? defaultAuthor} />
      </label>
      <label className="check">
        <input type="checkbox" name="published" defaultChecked={post?.published ?? false} />
        <span>Published on the public column.</span>
      </label>
      <button className="btn btn-copper" type="submit" disabled={pending}>
        {pending ? "Saving" : "Save column"}
      </button>
    </form>
  );
}
