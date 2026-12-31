import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { enforceRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { generate } from "@/lib/ai";
import { aiErrorResponse } from "@/lib/ai/respond";

/** The setup page's "Test connection" button. */
export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Sign in to test the connection." }, { status: 401 });

    const limited = await enforceRateLimit(req, "ai:status", userId, RATE_LIMITS.ai.limit, RATE_LIMITS.ai.windowMs);
    if (limited) return limited;

    await generate({ prompt: "Reply with the single word OK." });
    return NextResponse.json({ ok: true });
  } catch (error) {
    // The person running a local copy needs the provider's own words to fix a
    // bad key or model name. A deployed site must not show them to visitors.
    if (process.env.NODE_ENV !== "production" && error instanceof Error) {
      return NextResponse.json({ error: error.message.slice(0, 500) }, { status: 502 });
    }
    return aiErrorResponse("POST /api/ai/status", error);
  }
}
