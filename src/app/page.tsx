import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/features/requests/dashboard-shell";
import { RequestsDashboard } from "@/features/requests/requests-dashboard";
import { getSessionCookieName, getSessionUser } from "@/server/session";

export default async function HomePage() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(getSessionCookieName())?.value;
  const user = getSessionUser(sessionId);

  if (!user) redirect(sessionId ? "/login?message=session-expired" : "/login");

  return (
    <DashboardShell user={user}>
      <RequestsDashboard role={user.role} />
    </DashboardShell>
  );
}
