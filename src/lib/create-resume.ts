import { DEFAULT_THEME, type ResumeData } from "@/types";

/** Creates a saved resume and returns its id. Entries from an import need ids. */
export async function createResume(data: Partial<ResumeData> = {}): Promise<string> {
  const withId = <T extends object>(items: T[] | undefined) =>
    (items ?? []).map((item) => ({ ...item, id: crypto.randomUUID() }));

  const res = await fetch("/api/resume/new", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...data,
      experience: withId(data.experience),
      education: withId(data.education),
      theme: DEFAULT_THEME,
    }),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.id) {
    throw new Error(body?.error ?? "Couldn't create the resume. Try again.");
  }
  return body.id as string;
}
