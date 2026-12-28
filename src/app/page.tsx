import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import LogoutButton from "@/features/auth/logout-button";
import { getSessionCookieName, getSessionUser } from "@/server/session";

export default async function HomePage() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(getSessionCookieName())?.value;
  const user = getSessionUser(sessionId);

  if (!user) redirect(sessionId ? "/login?message=session-expired" : "/login");

  return (
    <main className="min-h-screen p-8 sm:p-10">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
        <div>
          <p className="text-sm text-[var(--muted)]">
            Signed in as {user.role}
          </p>
          <h1 className="mt-1 text-2xl font-semibold">Welcome, {user.name}</h1>
        </div>
        <LogoutButton />
      </div>
      <section className="mx-auto mt-8 max-w-5xl rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <h2 className="text-lg font-semibold">Service Request Operations</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Your protected dashboard shell is ready. Request monitoring views are
          coming in the next phase.
        </p>
      </section>
    </main>
  );
}
