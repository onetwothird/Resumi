import AiRewrite from "./AiRewrite";
import Field from "./Field";
import type { StepProps } from "./types";

export default function SummaryStep({ data, onChange, aiEnabled }: StepProps & { aiEnabled: boolean }) {
  const setSummary = (summary: string) => onChange({ ...data, summary });

  return (
    <div className="space-y-4">
      <Field
        label="Professional summary"
        rows={7}
        value={data.summary}
        onChange={setSummary}
        hint="Say what you do, how long you've done it, and one thing you're good at."
      />
      <AiRewrite kind="summary" value={data.summary} jobTitle={data.jobTitle} aiEnabled={aiEnabled} onChange={setSummary} />
    </div>
  );
}
