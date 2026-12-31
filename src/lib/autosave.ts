export type SaveState = "saved" | "pending" | "saving" | "error";

interface Options<T> {
  /** Receives the latest value and must reject when it was not stored. */
  save: (value: T) => Promise<void>;
  delayMs: number;
  onState: (state: SaveState, error?: unknown) => void;
}

/** Debounced saving that never runs two requests at once or drops an edit. */
export function createAutosaver<T = void>({ save, delayMs, onState }: Options<T>) {
  let latest: T;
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
        await save(latest);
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
    schedule(value: T) {
      latest = value;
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
