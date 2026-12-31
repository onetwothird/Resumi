import { describe, expect, it } from "vitest";
import { emptyResume, normalizeLoadedResume } from "@/lib/resume-data";

describe("normalizeLoadedResume", () => {
  it("turns SQL nulls into empty strings", () => {
    const resume = normalizeLoadedResume({ phone: null, summary: null, skills: null, theme: null });
    expect(resume).toMatchObject({ phone: "", summary: "", skills: "", theme: emptyResume().theme });
  });
  it("gives entries without an id a unique one", () => {
    const { experience } = normalizeLoadedResume({ experience: [{ company: "A" }, { company: "B", role: null }] });
    expect(experience?.map((e) => e.company)).toEqual(["A", "B"]);
    expect(new Set(experience?.map((e) => e.id)).size).toBe(2);
    expect(experience?.[1].role).toBe("");
  });
});
