import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/features/requests/components/dashboard-shell";
import { getSessionCookieName, getSessionUser } from "@/server/session";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(getSessionCookieName())?.value;
  const user = getSessionUser(sessionId);

  if (!user) redirect(sessionId ? "/login?message=session-expired" : "/login");

  return <DashboardShell user={user}>{children}</DashboardShell>;
}
