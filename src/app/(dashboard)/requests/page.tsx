import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { RequestsDashboard } from "@/features/requests/components/requests-dashboard";
import { getSessionCookieName, getSessionUser } from "@/server/session";

export default async function RequestsPage() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(getSessionCookieName())?.value;
  const user = getSessionUser(sessionId);

  if (!user) redirect(sessionId ? "/login?message=session-expired" : "/login");

  return (
    <RequestsDashboard role={user.role} showSummary={false} title="Requests" />
  );
}
