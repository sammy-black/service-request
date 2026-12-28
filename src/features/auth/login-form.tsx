"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type LoginFormProps = {
  notice?: string;
};

export default function LoginForm({ notice }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(undefined);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const body: unknown = await response.json();

      if (!response.ok) {
        const errorMessage =
          typeof body === "object" &&
          body !== null &&
          "error" in body &&
          typeof body.error === "object" &&
          body.error !== null &&
          "message" in body.error &&
          typeof body.error.message === "string"
            ? body.error.message
            : "Sign in failed. Please try again.";
        setError(errorMessage);
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Unable to reach the sign-in service. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <section className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface)] p-7 shadow-sm sm:p-9">
        <p className="text-sm font-semibold tracking-wide text-[var(--accent)]">
          SERVICE REQUEST OPERATIONS
        </p>
        <h1 className="mt-3 text-2xl font-semibold">Sign in</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Use your operations account to access the dashboard.
        </p>
        {notice ? (
          <p
            className="mt-5 rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm"
            role="status"
          >
            {notice}
          </p>
        ) : null}
        {error ? (
          <p
            className="mt-5 rounded-md border border-red-500/40 bg-red-500/10 p-3 text-sm"
            role="alert"
          >
            {error}
          </p>
        ) : null}
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="email">
              Email
            </label>
            <input
              autoComplete="username"
              className="min-h-11 w-full rounded-md border border-[var(--border)] bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              id="email"
              name="email"
              onChange={(event) => setEmail(event.target.value)}
              required
              value={email}
              type="email"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="password">
              Password
            </label>
            <input
              autoComplete="current-password"
              className="min-h-11 w-full rounded-md border border-[var(--border)] bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              id="password"
              name="password"
              onChange={(event) => setPassword(event.target.value)}
              required
              value={password}
              type="password"
            />
          </div>
          <button
            className="min-h-11 w-full rounded-md bg-[var(--accent)] px-4 text-sm font-semibold text-white transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <div className="mt-5 border-t border-[var(--border)] pt-4">
          <p className="text-xs font-medium text-[var(--muted)]">
            Fill a demo account
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              className="min-h-10 rounded-md border border-[var(--border)] px-3 text-sm font-medium outline-none hover:bg-black/5 focus-visible:ring-2 focus-visible:ring-[var(--accent)] dark:hover:bg-white/5"
              onClick={() => {
                setEmail("kayode.ops@dispatchdesk.test");
                setPassword("Dispatch#Admin26");
                setError(undefined);
              }}
              type="button"
            >
              Use admin account
            </button>
            <button
              className="min-h-10 rounded-md border border-[var(--border)] px-3 text-sm font-medium outline-none hover:bg-black/5 focus-visible:ring-2 focus-visible:ring-[var(--accent)] dark:hover:bg-white/5"
              onClick={() => {
                setEmail("samuel.view@dispatchdesk.test");
                setPassword("Dispatch#View26");
                setError(undefined);
              }}
              type="button"
            >
              Use viewer account
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
