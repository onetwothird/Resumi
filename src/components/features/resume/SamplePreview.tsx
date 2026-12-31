"use client";

import ResumeRenderer from "./templates/renderer";
import { SAMPLE_RESUME } from "./templates/sample-data";

/** A real rendered resume, not a picture of one. */
export default function SamplePreview() {
  return (
    <div aria-hidden className="relative h-[470px] w-[334px] overflow-hidden bg-white shadow-2xl sm:h-[592px] sm:w-[419px]">
      <div className="pointer-events-none absolute left-0 top-0 origin-top-left scale-[0.42] sm:scale-[0.527]">
        <ResumeRenderer data={SAMPLE_RESUME} editMode={false} />
      </div>
    </div>
  );
}
