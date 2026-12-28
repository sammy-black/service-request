import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/features/requests/dashboard-shell";
import { RequestDetails } from "@/features/requests/request-details";
import { getSessionCookieName, getSessionUser } from "@/server/session";

type RequestPageProps = {
  params: Promise<{ id: string }>;
};

export default async function RequestPage({ params }: RequestPageProps) {
  const { id } = await params;
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(getSessionCookieName())?.value;
  const user = getSessionUser(sessionId);

  if (!user) redirect(sessionId ? "/login?message=session-expired" : "/login");

  return (
    <DashboardShell user={user}>
      <RequestDetails id={id} role={user.role} />
    </DashboardShell>
  );
}
