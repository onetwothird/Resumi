import { describe, expect, it } from "vitest";
import { emptyResume } from "@/lib/resume-data";
import { reviewResume } from "@/lib/review";

const good = {
  ...emptyResume(),
  firstName: "Ana",
  lastName: "Cruz",
  jobTitle: "Nurse",
  email: "ana@example.com",
  phone: "+63 900 000 0000",
  summary: "Registered nurse with six years on busy medical wards, known for calm triage.",
  experience: [{ id: "1", company: "St. Luke's", role: "Nurse", date: "2020", description: "• Led a team" }],
  education: [{ id: "1", school: "UP", degree: "BSN", date: "2019" }],
  skills: "Triage, IV therapy, Charting, BLS, Patient education",
};
const failing = (data: typeof good) => reviewResume(data).filter((c) => !c.ok).map((c) => c.id);

describe("reviewResume", () => {
  it("passes a complete resume", () => expect(failing(good)).toEqual([]));
  it("flags everything on a blank one and points at the step that fixes it", () => {
    const checks = reviewResume(emptyResume());
    expect(checks.every((c) => !c.ok)).toBe(true);
    expect(checks.find((c) => c.id === "email")?.step).toBe("details");
    expect(checks.find((c) => c.id === "skills")?.step).toBe("skills");
  });
  it("flags a malformed email", () => expect(failing({ ...good, email: "ana@" })).toEqual(["email"]));
  it("reads formatted fields as text", () => {
    expect(failing({ ...good, email: "<b>ana@example.com</b>", firstName: "<br>", lastName: "" })).toEqual(["name"]);
  });
  it("flags a job with no description and too few skills", () => {
    const experience = [{ ...good.experience[0], description: "" }];
    expect(failing({ ...good, experience, skills: "Triage" })).toEqual(["experience", "skills"]);
  });
});
