"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

export default function TestConnection() {
  const [state, setState] = useState<"idle" | "busy" | "ok">("idle");
  const [error, setError] = useState<string | null>(null);

  const test = async () => {
    setState("busy");
    setError(null);
    const res = await fetch("/api/ai/status", { method: "POST" }).catch(() => null);
    const body = await res?.json().catch(() => null);
    if (res?.ok) return setState("ok");
    setState("idle");
    setError(body?.error ?? "Couldn't reach the server.");
  };

  return (
    <div>
      <button type="button" className="btn-primary" onClick={test} disabled={state === "busy"}>
        {state === "busy" && <Loader2 size={16} className="animate-spin" />}
        Test connection
      </button>
      <p role="status" className="mt-2 text-sm font-semibold text-emerald-800">
        {state === "ok" && "The AI answered. You're set."}
      </p>
      {error && (
        <p role="alert" className="mt-2 break-words text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
