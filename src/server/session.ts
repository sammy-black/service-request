import { randomBytes } from "node:crypto";
import type { User } from "@/features/auth/types";
import { sessionTtlSchema } from "@/features/auth/schemas";

type SessionRecord = {
  userId: string;
  expiresAt: number;
};

type GlobalWithSessions = typeof globalThis & {
  __serviceRequestSessions?: Map<string, SessionRecord>;
};

const globalWithSessions = globalThis as GlobalWithSessions;
const sessionCookieName = "service_session";

const users: Array<User & { password: string }> = [
  {
    id: "USR-001",
    name: "Kayode Okafor",
    email: "kayode.ops@dispatchdesk.test",
    role: "admin",
    password: "Dispatch#Admin26",
  },
  {
    id: "USR-002",
    name: "Samuel Bakare",
    email: "samuel.view@dispatchdesk.test",
    role: "viewer",
    password: "Dispatch#View26",
  },
];

const getSessionStore = () => {
  globalWithSessions.__serviceRequestSessions ??= new Map();
  return globalWithSessions.__serviceRequestSessions;
};

const toPublicUser = (user: User & { password: string }): User => ({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role,
});

const getSessionTtlSeconds = () => {
  const parsed = sessionTtlSchema.safeParse(
    process.env.SESSION_TTL_SECONDS ?? "28800",
  );

  if (!parsed.success)
    throw new Error(
      "SESSION_TTL_SECONDS must be an integer from 60 to 2592000.",
    );

  return parsed.data;
};

export const getSessionCookieName = () => sessionCookieName;

export const getSessionCookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: getSessionTtlSeconds(),
});

export const authenticateUser = (
  email: string,
  password: string,
): User | undefined => {
  const user = users.find(
    (candidate) =>
      candidate.email.toLocaleLowerCase() === email.toLocaleLowerCase(),
  );

  if (!user || user.password !== password) return undefined;

  return toPublicUser(user);
};

export const createSession = (user: User) => {
  const sessionId = randomBytes(32).toString("base64url");
  const expiresAt = Date.now() + getSessionTtlSeconds() * 1000;
  getSessionStore().set(sessionId, { userId: user.id, expiresAt });
  return { sessionId, expiresAt };
};

export const getSessionUser = (
  sessionId: string | undefined,
): User | undefined => {
  if (!sessionId) return undefined;

  const sessions = getSessionStore();
  const session = sessions.get(sessionId);

  if (!session || session.expiresAt <= Date.now()) {
    sessions.delete(sessionId);
    return undefined;
  }

  const user = users.find((candidate) => candidate.id === session.userId);

  if (!user) return undefined;

  return toPublicUser(user);
};

export const destroySession = (sessionId: string | undefined) => {
  if (sessionId) getSessionStore().delete(sessionId);
};
