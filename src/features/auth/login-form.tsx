"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { RHFFormInput } from "@/components/hook-form/rhf-form-input";
import { loginSchema } from "@/lib/schemas";

type LoginFormProps = {
  notice?: string;
};

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginForm({ notice }: LoginFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    setError(undefined);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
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
    }
  });

  const fillDemoAccount = (email: string, password: string) => {
    form.setValue("email", email, { shouldDirty: true, shouldValidate: true });
    form.setValue("password", password, {
      shouldDirty: true,
      shouldValidate: true,
    });
    form.clearErrors();
    setError(undefined);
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
          <div className="mt-5">
            <Alert role="status">{notice}</Alert>
          </div>
        ) : null}
        {error ? (
          <div className="mt-5">
            <Alert variant="destructive">{error}</Alert>
          </div>
        ) : null}
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <RHFFormInput
            autoComplete="username"
            control={form.control}
            label="Email"
            name="email"
            type="email"
          />
          <RHFFormInput
            autoComplete="current-password"
            control={form.control}
            label="Password"
            name="password"
            type="password"
          />
          <Button
            className="w-full"
            disabled={form.formState.isSubmitting}
            type="submit"
          >
            {form.formState.isSubmitting ? "Signing in…" : "Sign in"}
          </Button>
        </form>
        <div className="mt-5 border-t border-[var(--border)] pt-4">
          <p className="text-xs font-medium text-[var(--muted)]">
            Fill a demo account
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Button
              className="w-full"
              onClick={() =>
                fillDemoAccount(
                  "kayode.ops@dispatchdesk.test",
                  "Dispatch#Admin26",
                )
              }
              type="button"
              variant="outline"
            >
              Use admin account
            </Button>
            <Button
              className="w-full"
              onClick={() =>
                fillDemoAccount(
                  "samuel.view@dispatchdesk.test",
                  "Dispatch#View26",
                )
              }
              type="button"
              variant="outline"
            >
              Use viewer account
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
