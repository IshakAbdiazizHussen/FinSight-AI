"use client";
import { Brand, Theme } from "../ui";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
export default function Login() {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <main className="login">
      <header>
        <Brand />
        <Theme />
      </header>
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          if (!pending) start(() => router.push("/dashboard"));
        }}
      >
        <small>Financial intelligence</small>
        <h1>Sign in</h1>
        <p>
          Demo only. Use the sample details below. No account is authenticated.
        </p>
        <label>
          Email
          <input
            readOnly
            required
            type="email"
            defaultValue="demo@example.invalid"
            autoComplete="off"
          />
        </label>
        <label>
          Password
          <input
            readOnly
            required
            type="password"
            defaultValue="sample"
            autoComplete="off"
          />
        </label>
        <button className="primary" disabled={pending} aria-busy={pending}>
          Sign in to demo
        </button>
        {pending && <p role="status">Opening demo workspace…</p>}
        <Link href="/">← Back to home</Link>
      </form>
    </main>
  );
}
