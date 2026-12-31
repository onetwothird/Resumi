import { DEFAULT_THEME, type EducationItem, type ExperienceItem, type ResumeData, type ResumeTheme } from "@/types";

export const emptyResume = (): ResumeData => ({
  title: "",
  titleIsCustom: false,
  firstName: "",
  lastName: "",
  jobTitle: "",
  email: "",
  phone: "",
  address: "",
  summary: "",
  experience: [],
  education: [],
  skills: "",
  certifications: "",
  theme: { ...DEFAULT_THEME },
});

const str = (v: unknown) => (typeof v === "string" ? v : "");

/** Every entry needs a unique id: the editor keys updates and deletes on it. */
function withIds<T extends { id: string }>(value: unknown, keys: string[]): T[] {
  if (!Array.isArray(value)) return [];
  return value.map((entry) => {
    const item = (entry ?? {}) as Record<string, unknown>;
    return {
      ...Object.fromEntries(keys.map((key) => [key, str(item[key])])),
      id: str(item.id) || crypto.randomUUID(),
    } as T;
  });
}

/** A saved row has SQL NULL in blank columns; inputs need strings. */
export function normalizeLoadedResume(saved: Record<string, unknown>): ResumeData {
  return {
    ...emptyResume(),
    ...saved,
    firstName: str(saved.firstName),
    lastName: str(saved.lastName),
    jobTitle: str(saved.jobTitle),
    email: str(saved.email),
    phone: str(saved.phone),
    address: str(saved.address),
    summary: str(saved.summary),
    skills: str(saved.skills),
    certifications: str(saved.certifications),
    experience: withIds<ExperienceItem>(saved.experience, ["company", "role", "date", "description"]),
    education: withIds<EducationItem>(saved.education, ["school", "degree", "date"]),
    theme: (saved.theme as ResumeTheme | null) ?? { ...DEFAULT_THEME },
    blockStyles: (saved.blockStyles as ResumeData["blockStyles"]) ?? undefined,
  };
}
