"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FilePlus2, Loader2, Upload } from "lucide-react";
import { createResume } from "@/lib/create-resume";

export default function StartOptions({ aiEnabled }: { aiEnabled: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"blank" | "import" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (kind: "blank" | "import", make: () => Promise<string>) => {
    setBusy(kind);
    setError(null);
    try {
      router.push(`/resume/${await make()}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
      setBusy(null);
    }
  };

  const importPdf = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.type !== "application/pdf") return setError("Choose a PDF file.");
    if (file.size > 4 * 1024 * 1024) return setError("That PDF is larger than 4 MB. Export a smaller copy and try again.");

    void run("import", async () => {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/ai/parse-pdf", { method: "POST", body: form });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body) throw new Error(body?.error ?? "Couldn't read that PDF.");
      return createResume(body);
    });
  };

  const card = "flex w-full flex-col items-start gap-2 rounded-xl border border-line bg-white p-6 text-left";

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <button type="button" className={`${card} hover:border-pen disabled:opacity-60`} disabled={busy !== null} onClick={() => run("blank", () => createResume())}>
          {busy === "blank" ? <Loader2 className="animate-spin text-pen" /> : <FilePlus2 className="text-pen" />}
          <span className="font-display text-lg font-bold">Start from blank</span>
          <span className="text-sm text-muted">Answer one section at a time. Takes about 10 minutes.</span>
        </button>
        {aiEnabled ? (
          <label className={`${card} cursor-pointer hover:border-pen focus-within:ring-2 focus-within:ring-pen`}>
            {busy === "import" ? <Loader2 className="animate-spin text-pen" /> : <Upload className="text-pen" />}
            <span className="font-display text-lg font-bold">{busy === "import" ? "Reading your PDF" : "Import a PDF"}</span>
            <span className="text-sm text-muted">AI fills in the sections from your old resume. Check them afterwards. Up to 4 MB.</span>
            <input type="file" accept="application/pdf" className="sr-only" disabled={busy !== null} onChange={importPdf} />
          </label>
        ) : (
          <div className={card}>
            <Upload className="text-muted" />
            <span className="font-display text-lg font-bold">Import a PDF</span>
            <span className="text-sm text-muted">
              Needs AI, which isn&rsquo;t set up yet.{" "}
              <Link href="/setup" className="font-semibold text-pen underline">
                Set it up
              </Link>
            </span>
          </div>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}
    </>
  );
}
