import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import LoginForm from "@/features/auth/components/login-form";
import { getSessionCookieName, getSessionUser } from "@/server/session";

type LoginPageProps = {
  searchParams: Promise<{ message?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(getSessionCookieName())?.value;

  if (getSessionUser(sessionId)) redirect("/");

  const params = await searchParams;
  const notice =
    params.message === "session-expired"
      ? "Your session expired. Please sign in again."
      : undefined;

  return <LoginForm notice={notice} />;
}
