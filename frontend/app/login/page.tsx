"use client";
import { Brand, Theme } from "../ui";
import { useRouter } from "next/navigation";
import Link from "next/link";
export default function Login() {
  const router = useRouter();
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
          router.push("/dashboard");
        }}
      >
        <small>Financial intelligence</small>
        <h1>Sign in</h1>
        <p>Local demo only. Use the sample details below.</p>
        <label>
          Email
          <input
            required
            type="email"
            defaultValue="demo@example.invalid"
            autoComplete="off"
          />
        </label>
        <label>
          Password
          <input
            required
            type="password"
            defaultValue="sample"
            autoComplete="off"
          />
        </label>
        <button className="primary">Sign in to demo</button>
        <Link href="/">← Back to home</Link>
      </form>
    </main>
  );
}
