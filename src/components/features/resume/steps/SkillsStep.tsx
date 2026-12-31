import Field from "./Field";
import type { StepProps } from "./types";

export default function SkillsStep({ data, onChange }: StepProps) {
  return (
    <div className="space-y-4">
      <Field
        label="Skills"
        rows={5}
        value={data.skills}
        onChange={(skills) => onChange({ ...data, skills })}
        placeholder="Customer service, Excel, Forklift licence"
      />
      <Field
        label="Certifications (optional)"
        rows={4}
        value={data.certifications}
        onChange={(certifications) => onChange({ ...data, certifications })}
      />
    </div>
  );
}
