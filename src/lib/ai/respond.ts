import { NextResponse } from "next/server";
import { AiNotConfiguredError, AiUserError } from "./errors";

/** Turns an AI failure into a response without leaking provider detail. */
export function aiErrorResponse(scope: string, error: unknown) {
  if (error instanceof AiNotConfiguredError) {
    return NextResponse.json({ error: error.message, code: "ai_not_configured" }, { status: 503 });
  }
  if (error instanceof AiUserError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error(`[${scope}]`, error instanceof Error ? error.message : error);
  return NextResponse.json(
    { error: "The AI service didn't respond. Try again in a moment." },
    { status: 502 }
  );
}
