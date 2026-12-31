import type { ResumeData } from "@/types";

export interface StepProps {
  data: ResumeData;
  onChange: (data: ResumeData) => void;
}
