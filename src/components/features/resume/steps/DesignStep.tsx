/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import { Check, ImagePlus, X } from "lucide-react";
import { DEFAULT_THEME, THEME_COLOR_PRESETS, type ResumeFontSize, type ResumeTheme } from "@/types";
import { photoToDataUrl } from "@/lib/photo";
import TemplateLibrary from "../templates/TemplateLibrary";
import { EXTENDED_FONTS } from "../templates/fonts";
import type { StepProps } from "./types";

const COLOR_NAMES = ["Indigo", "Blue", "Teal", "Green", "Olive", "Amber", "Red", "Pink", "Purple", "Slate"];
const SIZES: { value: ResumeFontSize; label: string }[] = [
  { value: "sm", label: "Small" },
  { value: "md", label: "Medium" },
  { value: "lg", label: "Large" },
];

export default function DesignStep({ data, onChange }: StepProps) {
  const theme = data.theme ?? DEFAULT_THEME;
  const photo = (theme as ResumeTheme & { profileImage?: string | null }).profileImage;
  const [photoError, setPhotoError] = useState<string | null>(null);
  const setTheme = (changes: Record<string, unknown>) =>
    onChange({ ...data, theme: { ...theme, ...changes } as ResumeTheme });

  const choosePhoto = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setPhotoError(null);
    try {
      setTheme({ profileImage: await photoToDataUrl(file) });
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : "That photo couldn't be added.");
    }
  };

  return (
    <div className="space-y-7">
      <fieldset>
        <legend className="mb-2 font-bold">Colour</legend>
        <div className="flex flex-wrap gap-2">
          {THEME_COLOR_PRESETS.map((color, i) => (
            <button
              key={color}
              type="button"
              onClick={() => setTheme({ primaryColor: color })}
              aria-label={COLOR_NAMES[i] ?? color}
              aria-pressed={theme.primaryColor.toLowerCase() === color}
              className="flex size-11 items-center justify-center rounded-full border border-black/10"
              style={{ backgroundColor: color }}
            >
              {theme.primaryColor.toLowerCase() === color && <Check size={18} className="text-white" />}
            </button>
          ))}
          <label className="btn-secondary cursor-pointer">
            Custom
            <input type="color" value={theme.primaryColor} onChange={(e) => setTheme({ primaryColor: e.target.value })} className="size-6 cursor-pointer" />
          </label>
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Font</span>
          <select className="field min-h-11" value={theme.fontFamily} onChange={(e) => setTheme({ fontFamily: e.target.value })}>
            {EXTENDED_FONTS.map((font) => (
              <option key={font.value} value={font.value}>
                {font.label}
              </option>
            ))}
          </select>
        </label>
        <fieldset>
          <legend className="mb-1 text-sm font-semibold">Text size</legend>
          <div className="flex gap-1 rounded-lg bg-desk p-1">
            {SIZES.map((size) => (
              <button
                key={size.value}
                type="button"
                onClick={() => setTheme({ fontSize: size.value })}
                aria-pressed={theme.fontSize === size.value}
                className={`min-h-9 flex-1 rounded-md text-sm font-semibold ${theme.fontSize === size.value ? "bg-white shadow-sm" : "text-muted"}`}
              >
                {size.label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div>
        <h3 className="mb-1 font-bold">Photo (optional)</h3>
        <p className="mb-2 text-sm text-muted">Many countries expect resumes without one. Drag it on the preview to move it.</p>
        {photo ? (
          <div className="flex items-center gap-3">
            <img src={photo} alt="Your photo" className="size-14 rounded-full object-cover" />
            <button type="button" className="btn-secondary" onClick={() => setTheme({ profileImage: null })}>
              <X size={16} /> Remove photo
            </button>
          </div>
        ) : (
          <label className="btn-secondary cursor-pointer focus-within:ring-2 focus-within:ring-pen">
            <ImagePlus size={16} /> Add a photo
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" onChange={choosePhoto} />
          </label>
        )}
        {photoError && (
          <p role="alert" className="mt-2 text-sm text-red-700">
            {photoError}
          </p>
        )}
      </div>

      <div>
        <h3 className="mb-3 font-bold">Template</h3>
        <TemplateLibrary data={data} onChange={onChange} />
      </div>
    </div>
  );
}
