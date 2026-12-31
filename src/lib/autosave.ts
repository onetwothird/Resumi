export type SaveState = "saved" | "pending" | "saving" | "error";

interface Options {
  /** Must read the latest data itself and reject when it was not stored. */
  save: () => Promise<void>;
  delayMs: number;
  onState: (state: SaveState, error?: unknown) => void;
}

/** Debounced saving that never runs two requests at once or drops an edit. */
export function createAutosaver({ save, delayMs, onState }: Options) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let edits = 0;
  let savedEdits = 0;
  let running: Promise<boolean> | null = null;

  const isDirty = () => edits !== savedEdits;

  async function drain(): Promise<boolean> {
    while (isDirty()) {
      const target = edits;
      onState("saving");
      try {
        await save();
      } catch (error) {
        onState("error", error);
        return false;
      }
      savedEdits = target;
    }
    onState("saved");
    return true;
  }

  function run(): Promise<boolean> {
    running ??= drain().finally(() => {
      running = null;
    });
    return running;
  }

  return {
    isDirty,
    schedule() {
      edits += 1;
      if (!running) onState("pending");
      clearTimeout(timer);
      timer = setTimeout(() => void run(), delayMs);
    },
    async flush() {
      clearTimeout(timer);
      return isDirty() || running ? run() : true;
    },
    dispose() {
      clearTimeout(timer);
    },
  };
}
