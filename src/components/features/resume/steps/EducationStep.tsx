import { toPlainText } from "@/lib/rich-text";
import EntryList from "./EntryList";
import Field from "./Field";
import type { StepProps } from "./types";

export default function EducationStep({ data, onChange }: StepProps) {
  return (
    <EntryList
      noun="school or course"
      items={data.education ?? []}
      onChange={(education) => onChange({ ...data, education })}
      blank={() => ({ id: crypto.randomUUID(), school: "", degree: "", date: "" })}
      heading={(entry, i) => toPlainText(entry.school || entry.degree) || `Education ${i + 1}`}
    >
      {(entry, patch) => (
        <>
          <Field label="School" value={entry.school} onChange={(school) => patch({ school })} />
          <Field label="Degree or course" value={entry.degree} onChange={(degree) => patch({ degree })} />
          <Field label="Dates" value={entry.date} onChange={(date) => patch({ date })} placeholder="2018 - 2022" />
        </>
      )}
    </EntryList>
  );
}
