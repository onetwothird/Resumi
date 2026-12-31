"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useReactToPrint } from "react-to-print";
import { ArrowLeft, ArrowRight, Download, Eye, PenLine, Redo2, Undo2 } from "lucide-react";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { createAutosaver, type SaveState } from "@/lib/autosave";
import { toPlainText } from "@/lib/rich-text";
import { STEPS, type StepId } from "@/lib/steps";
import type { ResumeData } from "@/types";
import ResumeRenderer from "./templates/renderer";
import CheckStep from "./steps/CheckStep";
import DesignStep from "./steps/DesignStep";
import DetailsStep from "./steps/DetailsStep";
import EducationStep from "./steps/EducationStep";
import ExperienceStep from "./steps/ExperienceStep";
import SkillsStep from "./steps/SkillsStep";
import SummaryStep from "./steps/SummaryStep";

const A4_WIDTH = 794;
/** Long enough to stay well under the save endpoint's 30-per-minute limit. */
const SAVE_DELAY_MS = 2500;
/** Keystrokes closer together than this undo as one change. */
const UNDO_GROUP_MS = 800;

const SAVE_LABEL: Record<SaveState, string> = {
  saved: "Saved",
  pending: "Unsaved changes",
  saving: "Saving",
  error: "Not saved",
};

export default function Editor({ id, initial, aiEnabled }: { id: string; initial: ResumeData; aiEnabled: boolean }) {
  const router = useRouter();
  const [data, setData] = useState(initial);
  const dataRef = useRef(initial);
  const [step, setStep] = useState<StepId>("details");
  const [showPreview, setShowPreview] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [past, setPast] = useState<ResumeData[]>([]);
  const [future, setFuture] = useState<ResumeData[]>([]);
  const lastEditAt = useRef(0);

  const [saver] = useState(() =>
    createAutosaver<ResumeData>({
      delayMs: SAVE_DELAY_MS,
      onState: (state, error) => {
        setSaveState(state);
        setSaveError(error instanceof Error ? error.message : null);
      },
      save: async (latest) => {
        const payload: Partial<ResumeData> = { ...latest };
        delete payload.id;
        const res = await fetch(`/api/resume/${id}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new Error(body?.error ?? "Couldn't reach the server.");
        }
      },
    })
  );

  const apply = useCallback(
    (next: ResumeData) => {
      dataRef.current = next;
      setData(next);
      saver.schedule(next);
    },
    [saver]
  );

  const update = useCallback(
    (next: ResumeData) => {
      const now = Date.now();
      if (now - lastEditAt.current > UNDO_GROUP_MS) {
        const previous = dataRef.current;
        setPast((p) => [...p, previous].slice(-50));
      }
      lastEditAt.current = now;
      setFuture([]);
      apply(next);
    },
    [apply]
  );

  const undo = () => {
    const previous = past.at(-1);
    if (!previous) return;
    setPast(past.slice(0, -1));
    setFuture([dataRef.current, ...future]);
    lastEditAt.current = 0;
    apply(previous);
  };
  const redo = () => {
    const [next, ...rest] = future;
    if (!next) return;
    setFuture(rest);
    setPast([...past, dataRef.current]);
    lastEditAt.current = 0;
    apply(next);
  };

  // Save on the way out, and warn if the tab closes before that finished.
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (!saver.isDirty()) return;
      void saver.flush();
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      void saver.flush();
      saver.dispose();
    };
  }, [saver]);

  const leave = async () => {
    if (await saver.flush()) router.push("/dashboard");
    else setConfirmLeave(true);
  };

  const printRef = useRef<HTMLDivElement>(null);
  const download = useReactToPrint({
    contentRef: printRef,
    documentTitle: toPlainText(`${data.firstName} ${data.lastName}`).trim().replace(/\s+/g, "_") || "Resume",
  });

  // Fit the A4 sheet to its column, and reserve its scaled height.
  const deskRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ scale: 1, height: 1123 });
  useEffect(() => {
    const desk = deskRef.current;
    const sheet = printRef.current;
    if (!desk || !sheet) return;
    const measure = () => {
      const width = desk.clientWidth - 32;
      if (width > 0) setFit({ scale: Math.min(width / A4_WIDTH, 1), height: sheet.offsetHeight });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(desk);
    observer.observe(sheet);
    return () => observer.disconnect();
  }, []);

  const index = STEPS.findIndex((s) => s.id === step);
  const current = STEPS[index];
  const panelRef = useRef<HTMLDivElement>(null);
  const goTo = (next: StepId) => {
    setStep(next);
    setShowPreview(false);
    panelRef.current?.scrollTo(0, 0);
  };

  const fullName = toPlainText(`${data.firstName} ${data.lastName}`).trim();
  const derivedTitle = toPlainText(data.jobTitle).trim() || fullName || "Untitled Resume";

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <header className="flex items-center gap-2 border-b border-line bg-white px-2 py-2 sm:px-4">
        <button type="button" className="btn-quiet shrink-0 px-3" onClick={leave}>
          <ArrowLeft size={18} />
          <span className="sr-only sm:not-sr-only">My resumes</span>
        </button>
        <input
          aria-label="Resume name"
          className="min-h-11 min-w-0 flex-1 truncate rounded-md px-2 font-display font-bold outline-none focus:bg-desk"
          value={data.titleIsCustom ? (data.title ?? "") : derivedTitle}
          onChange={(e) => update({ ...data, title: e.target.value, titleIsCustom: true })}
        />
        <p role="status" className={`shrink-0 text-sm ${saveState === "error" ? "font-semibold text-red-700" : "text-muted"}`}>
          {SAVE_LABEL[saveState]}
        </p>
        <div className="hidden sm:flex">
          <button type="button" className="btn-quiet min-w-11 px-0" onClick={undo} disabled={!past.length} aria-label="Undo">
            <Undo2 size={18} />
          </button>
          <button type="button" className="btn-quiet min-w-11 px-0" onClick={redo} disabled={!future.length} aria-label="Redo">
            <Redo2 size={18} />
          </button>
        </div>
        <button type="button" className="btn-primary shrink-0 px-3 sm:px-4" onClick={() => download()}>
          <Download size={18} />
          <span className="sr-only sm:not-sr-only">Download PDF</span>
        </button>
      </header>

      {saveState === "error" && (
        <div role="alert" className="flex flex-wrap items-center justify-center gap-3 bg-red-50 px-4 py-2 text-sm text-red-800">
          <span>{saveError} Your changes are still here.</span>
          <button type="button" className="btn-secondary" onClick={() => void saver.flush()}>
            Save again
          </button>
        </div>
      )}

      <nav aria-label="Steps" className="no-scrollbar overflow-x-auto border-b border-line bg-white">
        <ol className="mx-auto flex w-max px-2">
          {STEPS.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => goTo(s.id)}
                aria-current={s.id === step ? "step" : undefined}
                className={`flex min-h-12 items-center gap-2 px-3 text-sm font-semibold ${s.id === step ? "text-ink" : "text-muted hover:text-ink"}`}
              >
                <span aria-hidden>{i + 1}</span>
                <span className={s.id === step ? "marker" : undefined}>{s.label}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div className="flex min-h-0 flex-1">
        <main className={`${showPreview ? "hidden" : "flex"} w-full flex-col bg-white lg:flex lg:w-[30rem] lg:shrink-0 lg:border-r lg:border-line`}>
          <div ref={panelRef} className="flex-1 overflow-y-auto p-4 sm:p-6">
            <div className="mx-auto max-w-xl">
              <h1 className="text-2xl font-bold">{current.title}</h1>
              <p className="mb-5 mt-1 text-muted">{current.hint}</p>
              {step === "details" && <DetailsStep data={data} onChange={update} />}
              {step === "experience" && <ExperienceStep data={data} onChange={update} aiEnabled={aiEnabled} />}
              {step === "education" && <EducationStep data={data} onChange={update} />}
              {step === "skills" && <SkillsStep data={data} onChange={update} />}
              {step === "summary" && <SummaryStep data={data} onChange={update} aiEnabled={aiEnabled} />}
              {step === "design" && <DesignStep data={data} onChange={update} />}
              {step === "check" && <CheckStep data={data} aiEnabled={aiEnabled} onFix={goTo} onDownload={() => download()} />}
            </div>
          </div>
          <div className="flex justify-between gap-2 border-t border-line p-3">
            <button type="button" className="btn-secondary" onClick={() => goTo(STEPS[index - 1].id)} disabled={index === 0}>
              <ArrowLeft size={16} /> Back
            </button>
            {index < STEPS.length - 1 && (
              <button type="button" className="btn-primary" onClick={() => goTo(STEPS[index + 1].id)}>
                Next: {STEPS[index + 1].label} <ArrowRight size={16} />
              </button>
            )}
          </div>
        </main>

        {/* Kept mounted when hidden: the PDF is printed from this sheet. */}
        <section
          ref={deskRef}
          aria-label="Resume preview. You can also click the text here to edit it."
          className={`${showPreview ? "block" : "hidden"} flex-1 overflow-y-auto overflow-x-hidden bg-desk lg:block`}
        >
          <div className="flex justify-center py-4 lg:py-8" style={{ height: fit.height * fit.scale + 64 }}>
            <div className="h-fit shrink-0 shadow-xl" style={{ transform: `scale(${fit.scale})`, transformOrigin: "top center" }}>
              <ResumeRenderer ref={printRef} data={data} onChange={update} editMode scale={fit.scale} />
            </div>
          </div>
        </section>
      </div>

      <button type="button" className="btn-primary min-h-12 rounded-none lg:hidden" onClick={() => setShowPreview((v) => !v)}>
        {showPreview ? <PenLine size={18} /> : <Eye size={18} />}
        {showPreview ? "Back to editing" : "Preview resume"}
      </button>

      <ConfirmModal
        open={confirmLeave}
        title="Leave without saving?"
        description="Your latest changes couldn't be saved. Leaving now loses them."
        confirmLabel="Leave anyway"
        cancelLabel="Stay here"
        danger
        onConfirm={() => router.push("/dashboard")}
        onCancel={() => setConfirmLeave(false)}
      />
    </div>
  );
}
