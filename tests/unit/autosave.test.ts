import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createAutosaver, type SaveState } from "@/lib/autosave";

function setup(save: () => Promise<void>) {
  const states: SaveState[] = [];
  const saver = createAutosaver({ save, delayMs: 1000, onState: (s) => states.push(s) });
  return { saver, states };
}

describe("createAutosaver", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("saves once after typing stops", async () => {
    const save = vi.fn(async () => {});
    const { saver, states } = setup(save);
    saver.schedule();
    await vi.advanceTimersByTimeAsync(600);
    saver.schedule();
    await vi.advanceTimersByTimeAsync(999);
    expect(save).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(save).toHaveBeenCalledTimes(1);
    expect(states.at(-1)).toBe("saved");
    expect(saver.isDirty()).toBe(false);
  });

  it("saves again when an edit arrives while a save is in flight", async () => {
    let release!: () => void;
    const save = vi.fn(() => new Promise<void>((resolve) => (release = resolve)));
    const { saver } = setup(save);
    saver.schedule();
    await vi.advanceTimersByTimeAsync(1000);
    saver.schedule();
    await vi.advanceTimersByTimeAsync(1000);
    expect(save).toHaveBeenCalledTimes(1); // never two at once
    release();
    await vi.advanceTimersByTimeAsync(0);
    expect(save).toHaveBeenCalledTimes(2);
    expect(saver.isDirty()).toBe(true);
    release();
    await vi.advanceTimersByTimeAsync(0);
    expect(saver.isDirty()).toBe(false);
  });

  it("keeps the edit and reports an error when saving fails, then retries on flush", async () => {
    const save = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(undefined);
    const { saver, states } = setup(save);
    saver.schedule();
    await vi.advanceTimersByTimeAsync(1000);
    expect(states.at(-1)).toBe("error");
    expect(saver.isDirty()).toBe(true);
    await expect(saver.flush()).resolves.toBe(true);
    expect(saver.isDirty()).toBe(false);
  });

  it("saves the newest value", async () => {
    const save = vi.fn(async () => {});
    const saver = createAutosaver<string>({ save, delayMs: 1000, onState: () => {} });
    saver.schedule("a");
    saver.schedule("ab");
    await saver.flush();
    expect(save).toHaveBeenCalledExactlyOnceWith("ab");
  });

  it("flush saves immediately and reports failure", async () => {
    const { saver } = setup(async () => {
      throw new Error("no");
    });
    saver.schedule();
    await expect(saver.flush()).resolves.toBe(false);
  });

  it("flush with nothing to save does not call save", async () => {
    const save = vi.fn(async () => {});
    await expect(setup(save).saver.flush()).resolves.toBe(true);
    expect(save).not.toHaveBeenCalled();
  });
});
