import { NextRequest } from "next/server";
import {
  authenticateUser,
  createSession,
  getSessionCookieName,
} from "@/server/session";

export const createSignedInRequest = (
  url: string,
  role: "admin" | "viewer" = "admin",
  headers: Record<string, string> = {},
) => {
  const credentials =
    role === "admin"
      ? ["kayode.ops@dispatchdesk.test", "Dispatch#Admin26"]
      : ["samuel.view@dispatchdesk.test", "Dispatch#View26"];
  const user = authenticateUser(credentials[0], credentials[1]);

  if (!user) throw new Error("Test account could not be authenticated.");

  const session = createSession(user);
  return new NextRequest(url, {
    headers: {
      cookie: `${getSessionCookieName()}=${session.sessionId}`,
      ...headers,
    },
  });
};
