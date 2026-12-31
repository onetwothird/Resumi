"use client";

import { useId, useState } from "react";
import { fromPlainText, toPlainText } from "@/lib/rich-text";

interface Props {
  label: string;
  /** Stored (HTML-escaped) value. */
  value: string | undefined;
  onChange: (value: string) => void;
  rows?: number;
  type?: "text" | "email" | "tel";
  placeholder?: string;
  autoComplete?: string;
  hint?: string;
}

/** A labelled input that shows stored rich text as plain text. */
export default function Field({ label, value, onChange, rows, type = "text", hint, ...rest }: Props) {
  const id = useId();
  const [emailTouched, setEmailTouched] = useState(false);
  const text = toPlainText(value);
  const badEmail = type === "email" && emailTouched && text.trim() !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim());
  const shared = {
    id,
    value: text,
    className: "field",
    "aria-describedby": hint || badEmail ? `${id}-note` : undefined,
    ...rest,
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">
        {label}
      </label>
      {rows ? (
        <textarea {...shared} rows={rows} onChange={(e) => onChange(fromPlainText(e.target.value))} />
      ) : (
        <input
          {...shared}
          type={type}
          aria-invalid={badEmail || undefined}
          onBlur={() => setEmailTouched(true)}
          onChange={(e) => onChange(fromPlainText(e.target.value))}
        />
      )}
      {(hint || badEmail) && (
        <p id={`${id}-note`} className={`mt-1 text-sm ${badEmail ? "text-red-700" : "text-muted"}`}>
          {badEmail ? "That doesn't look like a full email address." : hint}
        </p>
      )}
    </div>
  );
}
