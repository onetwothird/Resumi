"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, Sparkles, Undo2 } from "lucide-react";
import { fromPlainText, toPlainText } from "@/lib/rich-text";

interface Props {
  kind: "summary" | "description";
  value: string;
  jobTitle: string;
  aiEnabled: boolean;
  onChange: (value: string) => void;
}

export default function AiRewrite({ kind, value, jobTitle, aiEnabled, onChange }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previous, setPrevious] = useState<string | null>(null);

  if (!aiEnabled) {
    return (
      <p className="text-sm text-muted">
        AI rewriting is off.{" "}
        <Link href="/setup" className="font-semibold text-pen underline">
          Set it up
        </Link>
      </p>
    );
  }

  const rewrite = async () => {
    setError(null);
    const text = toPlainText(value).trim();
    if (!text) {
      setError("Write a rough version first, then the AI can tidy it.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/ai/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, text, jobTitle: toPlainText(jobTitle).slice(0, 160) }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || typeof body?.text !== "string") {
        throw new Error(body?.error ?? "The rewrite failed. Try again.");
      }
      setPrevious(value);
      onChange(fromPlainText(body.text));
    } catch (err) {
      setError(err instanceof Error ? err.message : "The rewrite failed. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={rewrite} disabled={busy} aria-busy={busy} className="btn-secondary">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
          {busy ? "Rewriting" : "Improve with AI"}
        </button>
        {previous !== null && !busy && (
          <button
            type="button"
            className="btn-quiet"
            onClick={() => {
              onChange(previous);
              setPrevious(null);
            }}
          >
            <Undo2 size={16} /> Restore my version
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
