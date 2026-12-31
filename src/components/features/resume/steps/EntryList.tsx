"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";

interface Props<T extends { id: string }> {
  items: T[];
  onChange: (items: T[]) => void;
  blank: () => T;
  noun: string;
  heading: (item: T, index: number) => string;
  children: (item: T, patch: (changes: Partial<T>) => void) => React.ReactNode;
}

/** Add, reorder (buttons work by keyboard and touch) and remove entries. */
export default function EntryList<T extends { id: string }>({ items, onChange, blank, noun, heading, children }: Props<T>) {
  const move = (from: number, to: number) => {
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  };

  return (
    <div className="space-y-4">
      {items.map((item, index) => {
        const name = heading(item, index);
        return (
          <fieldset key={item.id} className="rounded-xl border border-line p-4">
            <legend className="sr-only">{name}</legend>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="min-w-0 truncate font-bold">{name}</h3>
              <div className="flex shrink-0">
                <button type="button" className="btn-quiet min-w-11 px-0" disabled={index === 0} onClick={() => move(index, index - 1)} aria-label={`Move ${name} up`}>
                  <ArrowUp size={16} />
                </button>
                <button type="button" className="btn-quiet min-w-11 px-0" disabled={index === items.length - 1} onClick={() => move(index, index + 1)} aria-label={`Move ${name} down`}>
                  <ArrowDown size={16} />
                </button>
                <button type="button" className="btn-quiet min-w-11 px-0 hover:text-red-700" onClick={() => onChange(items.filter((i) => i.id !== item.id))} aria-label={`Remove ${name}`}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <div className="space-y-4">
              {children(item, (changes) => onChange(items.map((i) => (i.id === item.id ? { ...i, ...changes } : i))))}
            </div>
          </fieldset>
        );
      })}
      <button type="button" className="btn-secondary w-full border-dashed" onClick={() => onChange([...items, blank()])}>
        <Plus size={16} /> Add {items.length ? "another " : ""}
        {noun}
      </button>
    </div>
  );
}
