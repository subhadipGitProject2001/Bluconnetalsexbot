"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, ShieldCheck, UserPlus } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { createAdministrator } from "@/lib/admin-actions";
import type { AdministratorSummary } from "@/lib/admin-access";

export function AdminSettingsPanel({ initialAdministrators }: { initialAdministrators: AdministratorSummary[] }) {
  const router = useRouter();
  const [isAdding, startAdding] = useTransition();
  const [isChangingPassword, startChangingPassword] = useTransition();
  const [addStatus, setAddStatus] = useState<{ kind: "success" | "error"; message: string } | null>(null);
  const [passwordStatus, setPasswordStatus] = useState<{ kind: "success" | "error"; message: string } | null>(null);

  function handleAddAdministrator(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const confirmation = String(formData.get("confirmPassword") ?? "");

    if (password !== confirmation) {
      setAddStatus({ kind: "error", message: "The passwords do not match." });
      return;
    }

    setAddStatus(null);
    startAdding(async () => {
      const result = await createAdministrator({ name, email, password });
      setAddStatus({ kind: result.success ? "success" : "error", message: result.message });
      if (result.success) {
        form.reset();
        router.refresh();
      }
    });
  }

  function handleChangePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const currentPassword = String(formData.get("currentPassword") ?? "");
    const newPassword = String(formData.get("newPassword") ?? "");
    const confirmation = String(formData.get("confirmNewPassword") ?? "");

    if (newPassword !== confirmation) {
      setPasswordStatus({ kind: "error", message: "The new passwords do not match." });
      return;
    }
    if (newPassword.length < 12 || newPassword.length > 128) {
      setPasswordStatus({ kind: "error", message: "Use a password between 12 and 128 characters." });
      return;
    }

    setPasswordStatus(null);
    startChangingPassword(async () => {
      const result = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });

      if (result.error) {
        setPasswordStatus({ kind: "error", message: "Unable to update the password. Check the current password and try again." });
        return;
      }

      form.reset();
      setPasswordStatus({ kind: "success", message: "Password updated. Other sessions have been signed out." });
    });
  }

  return (
    <div className="admin-settings font-sans">
      <div className="page-heading admin-page-heading">
        <div>
          <div className="eyebrow"><span className="eyebrow-mark" /> ADMINISTRATION <span className="heading-divider">/</span> ACCESS</div>
          <h1>Administrator access</h1>
          <p className="page-subtitle">Manage who can access this workspace and keep your sign-in secure.</p>
        </div>
        <span className="state-pill state-pill--positive"><span className="state-dot" /> Passwords stay private</span>
      </div>

      <div className="admin-card-grid">
        <section className="panel admin-card" aria-labelledby="add-admin-title">
          <div className="admin-card-heading">
            <span className="admin-card-icon"><UserPlus aria-hidden="true" /></span>
            <div><h2 id="add-admin-title">Add an administrator</h2><p>Create a new workspace account with administrator access.</p></div>
          </div>
          <form className="admin-form" onSubmit={handleAddAdministrator}>
            <label htmlFor="admin-name">Full name</label>
            <input id="admin-name" name="name" autoComplete="name" maxLength={120} required />
            <label htmlFor="admin-email">Admin ID / email</label>
            <input id="admin-email" name="email" type="email" autoComplete="email" maxLength={254} required />
            <div className="admin-form-row">
              <div><label htmlFor="admin-password">Password</label><input id="admin-password" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></div>
              <div><label htmlFor="admin-confirm-password">Confirm password</label><input id="admin-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></div>
            </div>
            <p className="admin-help">Use 12–128 characters. The password is hashed by Better Auth and never shown again.</p>
            {addStatus && <p className={`admin-status admin-status--${addStatus.kind}`} role={addStatus.kind === "error" ? "alert" : "status"}>{addStatus.message}</p>}
            <button className="button button-primary admin-submit" type="submit" disabled={isAdding}><UserPlus aria-hidden="true" />{isAdding ? "Adding administrator…" : "Add administrator"}</button>
          </form>
        </section>

        <section className="panel admin-card" aria-labelledby="change-password-title">
          <div className="admin-card-heading">
            <span className="admin-card-icon"><KeyRound aria-hidden="true" /></span>
            <div><h2 id="change-password-title">Change your password</h2><p>Confirm your current password before setting a new one.</p></div>
          </div>
          <form className="admin-form" onSubmit={handleChangePassword}>
            <label htmlFor="current-password">Current password</label>
            <input id="current-password" name="currentPassword" type="password" autoComplete="current-password" required />
            <label htmlFor="new-password">New password</label>
            <input id="new-password" name="newPassword" type="password" autoComplete="new-password" minLength={12} maxLength={128} required />
            <label htmlFor="confirm-new-password">Confirm new password</label>
            <input id="confirm-new-password" name="confirmNewPassword" type="password" autoComplete="new-password" minLength={12} maxLength={128} required />
            <p className="admin-help">Changing your password signs out other active sessions.</p>
            {passwordStatus && <p className={`admin-status admin-status--${passwordStatus.kind}`} role={passwordStatus.kind === "error" ? "alert" : "status"}>{passwordStatus.message}</p>}
            <button className="button button-secondary admin-submit" type="submit" disabled={isChangingPassword}><KeyRound aria-hidden="true" />{isChangingPassword ? "Updating password…" : "Update password"}</button>
          </form>
        </section>
      </div>

      <section className="panel admin-card admin-list-card" aria-labelledby="administrator-list-title">
        <div className="admin-card-heading">
          <span className="admin-card-icon"><ShieldCheck aria-hidden="true" /></span>
          <div><h2 id="administrator-list-title">Workspace administrators</h2><p>{initialAdministrators.length} account{initialAdministrators.length === 1 ? "" : "s"} can manage this workspace.</p></div>
        </div>
        <ul className="admin-list">
          {initialAdministrators.map((administrator) => (
            <li className="admin-list-row" key={administrator.id}>
              <span className="profile-avatar" aria-hidden="true">{administrator.name.slice(0, 2).toUpperCase()}</span>
              <span className="admin-account-copy"><strong>{administrator.name}</strong><code>{administrator.email}</code></span>
              <span className="state-pill state-pill--positive"><span className="state-dot" /> Administrator</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
