import Field from "./Field";
import type { StepProps } from "./types";

export default function DetailsStep({ data, onChange }: StepProps) {
  const set = (field: string) => (value: string) => onChange({ ...data, [field]: value });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="First name" value={data.firstName} onChange={set("firstName")} autoComplete="given-name" />
      <Field label="Last name" value={data.lastName} onChange={set("lastName")} autoComplete="family-name" />
      <div className="sm:col-span-2">
        <Field label="Job title" value={data.jobTitle} onChange={set("jobTitle")} placeholder="Registered Nurse" />
      </div>
      <Field label="Email" type="email" value={data.email} onChange={set("email")} autoComplete="email" />
      <Field label="Phone" type="tel" value={data.phone} onChange={set("phone")} autoComplete="tel" />
      <div className="sm:col-span-2">
        <Field label="Location" value={data.address} onChange={set("address")} placeholder="City, Country" />
      </div>
    </div>
  );
}
