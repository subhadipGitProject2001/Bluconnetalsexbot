"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

function SignInForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const result = await authClient.signIn.email({ email, password });
      if (result.error) {
        setError("Sign-in failed. Check your credentials and try again.");
        return;
      }
      router.replace("/");
      router.refresh();
    } catch {
      setError("Sign-in is temporarily unavailable. Try again later.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-card" aria-labelledby="sign-in-title">
        <Link className="brand auth-brand" href="/" aria-label="BluConnet Alex AI">
          <span className="brand-mark"><span /></span>
          <span className="brand-copy"><strong>bluconnet</strong><small>ALEX INTELLIGENCE</small></span>
        </Link>
        <div className="auth-heading">
          <span className="eyebrow"><span className="eyebrow-mark" /> SECURE WORKSPACE</span>
          <h1 id="sign-in-title">Welcome back.</h1>
          <p>Sign in to the BluConnet Media operations console.</p>
        </div>
        {searchParams.get("service") === "database" && <p className="auth-notice" role="status">Authentication storage is unavailable. Check the self-hosted PostgreSQL connection.</p>}
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="email">Work email</label>
          <input id="email" name="email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} />
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="button button-primary auth-submit" type="submit" disabled={submitting}>{submitting ? "Signing in…" : "Sign in securely"}</button>
        </form>
        <div className="auth-footnote"><span className="state-dot" /> Account creation is restricted to the administrator bootstrap process.</div>
      </section>
      <p className="auth-caption">BLUCONNET ALEX AI <span>·</span> HUMAN-FIRST ADVERTISER RELATIONS</p>
    </main>
  );
}

export default function SignInPage() {
  return <Suspense fallback={<main className="auth-screen" aria-busy="true">Loading secure sign-in…</main>}><SignInForm /></Suspense>;
}
