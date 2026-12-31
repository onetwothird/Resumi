import type { ResumeData } from "@/types";
import { toPlainText } from "./rich-text";
import type { StepId } from "./steps";

export interface Check {
  id: "name" | "title" | "email" | "phone" | "experience" | "education" | "skills" | "summary";
  step: StepId;
  ok: boolean;
  label: string;
}

/** Offline checks, so the last step helps even with no AI configured. */
export function reviewResume(data: ResumeData): Check[] {
  const text = (value?: string) => toPlainText(value).trim();
  const jobs = data.experience ?? [];
  const skills = text(data.skills).split(/[,\n;•]+/).filter((s) => s.trim());

  return [
    { id: "name", step: "details", ok: !!text(data.firstName + data.lastName), label: "Your name is on it" },
    { id: "title", step: "details", ok: !!text(data.jobTitle), label: "A job title says what you're applying as" },
    { id: "email", step: "details", ok: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text(data.email)), label: "A working email address" },
    { id: "phone", step: "details", ok: !!text(data.phone), label: "A phone number" },
    {
      id: "experience",
      step: "experience",
      ok: jobs.length > 0 && jobs.every((j) => text(j.role) && text(j.description)),
      label: "Each job has a role and says what you did",
    },
    {
      id: "education",
      step: "education",
      ok: (data.education ?? []).some((e) => text(e.school) || text(e.degree)),
      label: "At least one school or course",
    },
    { id: "skills", step: "skills", ok: skills.length >= 5, label: "Five or more skills" },
    { id: "summary", step: "summary", ok: text(data.summary).length >= 60, label: "A summary of a sentence or more" },
  ];
}
