"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, Pencil, Plus, Trash2 } from "lucide-react";
import ConfirmModal from "@/components/ui/ConfirmModal";

export interface ResumeSummary {
  id: string;
  title: string;
  updatedAt: string;
  percentage: number;
}

export default function ResumeList({ resumes }: { resumes: ResumeSummary[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<ResumeSummary | null>(null);

  const act = async (resume: ResumeSummary, url: string, method: "POST" | "DELETE", failure: string) => {
    setBusyId(resume.id);
    setError(null);
    try {
      const res = await fetch(url, { method });
      if (!res.ok) throw new Error();
      router.refresh();
    } catch {
      setError(failure);
    } finally {
      setBusyId(null);
      setToDelete(null);
    }
  };

  if (resumes.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line bg-white px-6 py-14 text-center">
        <h2 className="text-xl font-bold">No resumes yet</h2>
        <p className="mb-5 mt-1 text-muted">Start one and we&rsquo;ll walk you through it section by section.</p>
        <Link href="/resume/new" className="btn-primary">
          <Plus size={18} /> New resume
        </Link>
      </div>
    );
  }

  return (
    <>
      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}
      <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
        {resumes.map((resume) => (
          <li key={resume.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
            <Link href={`/resume/${resume.id}`} className="min-w-48 flex-1">
              <span className="block truncate font-display text-lg font-bold hover:text-pen">{resume.title}</span>
              <span className="text-sm text-muted">
                {resume.percentage}% filled in, edited{" "}
                {new Date(resume.updatedAt).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}
              </span>
            </Link>
            <div className="flex gap-1">
              <Link href={`/resume/${resume.id}`} className="btn-secondary">
                <Pencil size={16} /> Edit
              </Link>
              <button type="button" className="btn-quiet min-w-11 px-0" disabled={busyId !== null} aria-label={`Duplicate ${resume.title}`} title="Duplicate" onClick={() => act(resume, `/api/resume/${resume.id}/duplicate`, "POST", "Couldn't duplicate that resume. Try again.")}>
                <Copy size={16} />
              </button>
              <button type="button" className="btn-quiet min-w-11 px-0 hover:text-red-700" disabled={busyId !== null} aria-label={`Delete ${resume.title}`} title="Delete" onClick={() => setToDelete(resume)}>
                <Trash2 size={16} />
              </button>
            </div>
          </li>
        ))}
      </ul>
      <ConfirmModal
        open={toDelete !== null}
        title="Delete this resume?"
        description={`"${toDelete?.title}" will be removed for good.`}
        confirmLabel="Delete resume"
        cancelLabel="Keep it"
        danger
        isLoading={busyId !== null}
        onConfirm={() => toDelete && act(toDelete, `/api/resume/${toDelete.id}`, "DELETE", "Couldn't delete that resume. Try again.")}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
