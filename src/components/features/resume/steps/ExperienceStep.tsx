import { toPlainText } from "@/lib/rich-text";
import AiRewrite from "./AiRewrite";
import EntryList from "./EntryList";
import Field from "./Field";
import type { StepProps } from "./types";

export default function ExperienceStep({ data, onChange, aiEnabled }: StepProps & { aiEnabled: boolean }) {
  return (
    <EntryList
      noun="job"
      items={data.experience ?? []}
      onChange={(experience) => onChange({ ...data, experience })}
      blank={() => ({ id: crypto.randomUUID(), company: "", role: "", date: "", description: "" })}
      heading={(job, i) => toPlainText(job.role || job.company) || `Job ${i + 1}`}
    >
      {(job, patch) => (
        <>
          <Field label="Role" value={job.role} onChange={(role) => patch({ role })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Company" value={job.company} onChange={(company) => patch({ company })} />
            <Field label="Dates" value={job.date} onChange={(date) => patch({ date })} placeholder="Jan 2022 - Present" />
          </div>
          <Field
            label="What you did"
            rows={5}
            value={job.description}
            onChange={(description) => patch({ description })}
            hint="One point per line. Numbers help: how many, how much, how often."
          />
          <AiRewrite
            kind="description"
            value={job.description}
            jobTitle={job.role || data.jobTitle}
            aiEnabled={aiEnabled}
            onChange={(description) => patch({ description })}
          />
        </>
      )}
    </EntryList>
  );
}
