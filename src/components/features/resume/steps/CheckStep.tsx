"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Download, Loader2, Sparkles } from "lucide-react";
import type { ResumeData } from "@/types";
import { requestAtsAnalysis, type AtsResult } from "@/lib/ats-client";
import { reviewResume } from "@/lib/review";
import type { StepId } from "@/lib/steps";

interface Props {
  data: ResumeData;
  aiEnabled: boolean;
  onFix: (step: StepId) => void;
  onDownload: () => void;
}

export default function CheckStep({ data, aiEnabled, onFix, onDownload }: Props) {
  const checks = reviewResume(data);
  const left = checks.filter((c) => !c.ok);
  const [busy, setBusy] = useState(false);
  const [ats, setAts] = useState<AtsResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyze = async () => {
    setBusy(true);
    setError(null);
    try {
      setAts(await requestAtsAnalysis(data));
    } catch (err) {
      setError(err instanceof Error ? err.message : "The analysis failed. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-7">
      <section>
        <h3 className="mb-2 font-bold">
          {left.length ? `${left.length} thing${left.length === 1 ? "" : "s"} to look at` : "Everything on the list is done"}
        </h3>
        <ul className="divide-y divide-line rounded-xl border border-line">
          {checks.map((check) => (
            <li key={check.id} className="flex min-h-12 items-center gap-3 px-3">
              <span
                className={`flex size-5 shrink-0 items-center justify-center rounded-full ${check.ok ? "bg-emerald-700 text-white" : "border-2 border-amber-600"}`}
              >
                {check.ok && <Check size={12} aria-hidden />}
              </span>
              <span className="flex-1 text-sm">
                <span className="sr-only">{check.ok ? "Done: " : "To do: "}</span>
                {check.label}
              </span>
              {!check.ok && (
                <button type="button" className="btn-quiet text-pen" onClick={() => onFix(check.step)} aria-label={`Fix: ${check.label}`}>
                  Fix
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <button type="button" className="btn-primary min-h-12 w-full text-base" onClick={onDownload}>
        <Download size={18} /> Download PDF
      </button>
      <p className="text-sm text-muted">Your browser&rsquo;s print window opens. Choose &ldquo;Save as PDF&rdquo; as the printer.</p>

      <section>
        <h3 className="mb-1 font-bold">AI review (optional)</h3>
        {aiEnabled ? (
          <>
            <p className="mb-3 text-sm text-muted">An estimate of how clearly it reads, with tips. No tool can promise how a given employer&rsquo;s system will score it.</p>
            <button type="button" className="btn-secondary" onClick={analyze} disabled={busy} aria-busy={busy}>
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              {busy ? "Reviewing" : ats ? "Review again" : "Review my resume"}
            </button>
          </>
        ) : (
          <p className="text-sm text-muted">
            AI review is off.{" "}
            <Link href="/setup" className="font-semibold text-pen underline">
              Set it up
            </Link>
          </p>
        )}
        {error && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {ats && (
          <div className="mt-4" aria-live="polite">
            <p className="font-display text-2xl font-bold">{ats.score} out of 100</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {ats.recommendations.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
