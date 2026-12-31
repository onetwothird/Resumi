import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { enforceRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { validationError } from "@/lib/api-response";
import { aiRewriteSchema } from "@/lib/validation";
import { generate } from "@/lib/ai";
import { aiErrorResponse } from "@/lib/ai/respond";

const TASKS = {
  summary:
    "Rewrite this professional summary so it is specific, confident and 2 to 4 sentences long.",
  description:
    "Rewrite this job description as short bullet points, one per line, each starting with '• ' and a strong action verb.",
};

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // Each call is billable, so bound it per user before doing any work.
    const limited = await enforceRateLimit(
      req,
      "ai:rewrite",
      userId,
      RATE_LIMITS.ai.limit,
      RATE_LIMITS.ai.windowMs
    );
    if (limited) return limited;

    const parsed = aiRewriteSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return validationError(parsed.error);
    const { kind, text, jobTitle } = parsed.data;

    const prompt = `${TASKS[kind]}
The person's job title is ${jobTitle || "not given"}.
Keep every fact as written. Never invent numbers, employers, tools or achievements.
Return only the rewritten text, with no quotes, headings or explanation.

<original>
${text}
</original>`;

    return NextResponse.json({ text: await generate({ prompt }) });
  } catch (error) {
    return aiErrorResponse("POST /api/ai/rewrite", error);
  }
}
