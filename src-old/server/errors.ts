import { NextResponse } from "next/server";

const errors = {
  INVALID_INPUT: { status: 400, message: "The request is invalid." },
  UNAUTHORIZED: { status: 401, message: "Please sign in to continue." },
  FORBIDDEN: { status: 403, message: "You do not have permission to do this." },
  NOT_FOUND: { status: 404, message: "The requested resource was not found." },
  CONFLICT: {
    status: 409,
    message: "The request conflicts with the current state.",
  },
} as const;

export type ErrorCode = keyof typeof errors;

export const errorResponse = (code: ErrorCode, message?: string) =>
  NextResponse.json(
    { error: { code, message: message ?? errors[code].message } },
    { status: errors[code].status },
  );
