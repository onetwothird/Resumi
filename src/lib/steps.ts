export const STEPS = [
  { id: "details", label: "Details", title: "Your details", hint: "How an employer will reach you." },
  { id: "experience", label: "Experience", title: "Work experience", hint: "Most recent first. Internships and volunteering count." },
  { id: "education", label: "Education", title: "Education", hint: "Most recent first." },
  { id: "skills", label: "Skills", title: "Skills and certifications", hint: "Separate skills with commas or new lines." },
  { id: "summary", label: "Summary", title: "Summary", hint: "Two to four sentences. Easier to write now that the rest is in." },
  { id: "design", label: "Design", title: "Design", hint: "Changing the look never changes your words." },
  { id: "check", label: "Download", title: "Check and download", hint: "Fix anything listed, then save your PDF." },
] as const;

export type StepId = (typeof STEPS)[number]["id"];
