import { z } from "zod";
import { sanitizeRichText } from "@/lib/sanitize";

/**
 * Request schemas for user-supplied payloads.
 *
 * Two jobs here:
 *   1. Bound the input. Previously every field was copied straight from the
 *      JSON body into the database, so a client could store megabytes in
 *      `summary` or an arbitrarily deep object in `theme`.
 *   2. Sanitize on write. Fields marked `richText` reach
 *      `dangerouslySetInnerHTML` in the template renderer, so they are
 *      sanitized here instead of at render time.
 *
 * Unknown keys are stripped by zod by default, which is what we want: the
 * request body can never set a field the handler did not explicitly declare
 * (no mass assignment, and `userId` can never come from the client).
 */

/** Plain-text field: trimmed, length-capped, stored as-is. */
const plain = (max: number) =>
  z
    .string()
    .max(max, `Must be ${max} characters or fewer`)
    .transform((s) => s.trim())
    .optional()
    .nullable();

/**
 * Rich-text field: capped, then run through the HTML allowlist.
 * `transform` runs after the length check, so the cap bounds the sanitizer
 * input too.
 */
const richText = (max: number) =>
  z
    .string()
    .max(max * 4, `Must be ${max} characters or fewer`)
    .transform((value) => sanitizeRichText(value, max))
    .optional()
    .nullable();

/** About 1.5 MB of image once base64 encoded. */
export const MAX_PHOTO_CHARS = 2_000_000;

const experienceItem = z.object({
  id: z.string().max(64).optional(),
  company: richText(120),
  role: richText(120),
  date: richText(80),
  description: richText(4_000),
});

const educationItem = z.object({
  id: z.string().max(64).optional(),
  school: richText(160),
  degree: richText(160),
  date: richText(80),
});

const textBlockStyle = z
  .object({
    bold: z.boolean().optional(),
    italic: z.boolean().optional(),
    underline: z.boolean().optional(),
    strike: z.boolean().optional(),
    align: z.enum(["left", "center", "right", "justify"]).optional(),
    // Whitelisted font stacks are resolved in fonts.tsx; anything else is
    // passed to `style.fontFamily` and would be arbitrary CSS injection.
    fontFamily: z
      .string()
      .max(200)
      .refine(
        (v) => /^[A-Za-z0-9\s'",\-().]+$/.test(v),
        "Unsupported font value"
      )
      .optional(),
    fontSize: z.number().min(6).max(96).optional(),
    lineHeight: z.string().max(16).optional(),
    letterSpacing: z.number().min(-10).max(40).optional(),
  })
  .partial();

const resumeTheme = z
  .object({
    primaryColor: z
      .string()
      .regex(/^#[0-9a-fA-F]{3,8}$/, "Invalid color")
      .optional(),
    fontFamily: z
      .string()
      .max(200)
      .refine((v) => /^[A-Za-z0-9\s'",\-().]+$/.test(v), "Unsupported font value")
      .optional(),
    layout: z.string().max(64).optional(),
    fontSize: z.enum(["sm", "md", "lg"]).optional(),
    // The photo lives in the theme as a data URL. Raster types only, and
    // small enough to stay under the host's request limit: the editor
    // downscales before storing.
    profileImage: z
      .string()
      .max(MAX_PHOTO_CHARS, "That photo is too large")
      .regex(/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/, "Unsupported image")
      .nullable()
      .optional(),
    imagePosX: z.number().min(-5_000).max(5_000).optional(),
    imagePosY: z.number().min(-5_000).max(5_000).optional(),
    imageWidth: z.number().min(10).max(2_000).optional(),
  })
  .partial();

/** Body of POST /api/resume/[id] */
export const resumePayloadSchema = z.object({
  title: plain(200),
  titleIsCustom: z.boolean().optional(),
  firstName: richText(120),
  lastName: richText(120),
  jobTitle: richText(160),
  email: richText(320),
  phone: richText(40),
  address: richText(300),
  summary: richText(5_000),
  experience: z.array(experienceItem).max(30).default([]),
  education: z.array(educationItem).max(20).default([]),
  skills: richText(4_000),
  certifications: richText(4_000),
  theme: resumeTheme.optional().nullable(),
  blockStyles: z.record(z.string().max(32), textBlockStyle).optional().nullable(),
});

export type ResumePayload = z.infer<typeof resumePayloadSchema>;

/** Body of PATCH /api/resume/[id] */
export const resumeTitleSchema = z.object({
  title: z
    .string()
    // 4x headroom over the sanitized cap, mirroring richText() above.
    .max(800, "Title must be 200 characters or fewer")
    // Resume.title is NOT NULL in the schema, so fall back rather than
    // writing null when the value sanitizes away to nothing.
    .transform((value) => sanitizeRichText(value, 200) ?? "Untitled Resume"),
});

/** Body of POST /api/ai/rewrite */
export const aiRewriteSchema = z.object({
  kind: z.enum(["summary", "description"]).default("summary"),
  text: z.string().trim().min(1).max(5_000),
  jobTitle: z.string().trim().max(160).optional(),
});

/** A text field the ATS analyzer reads. Null, because that is how the
 *  database (and so GET /api/resume/[id]) returns an empty column. */
const atsText = (max: number) => z.string().max(max).nullish();

/**
 * Body of POST /api/ai/analyze.
 *
 * Every field is nullish. Both callers send a resume straight from the
 * database or the editor, where empty fields are `null`; the old schema took
 * only strings and required a summary, so most real resumes were rejected
 * with "Invalid request." before the model was ever called. Whether there is
 * enough to score is decided by the handler instead, with a message that says
 * what to add.
 */
export const aiAnalyzeSchema = z.object({
  /** When set and owned by the caller, the score is saved on that resume. */
  resumeId: z.string().max(64).nullish(),
  firstName: atsText(120),
  lastName: atsText(120),
  jobTitle: atsText(160),
  summary: atsText(20_000),
  skills: atsText(16_000),
  certifications: atsText(16_000),
  experience: z
    .array(
      z.object({
        company: atsText(480),
        role: atsText(480),
        date: atsText(320),
        description: atsText(16_000),
      })
    )
    .max(30)
    .nullish(),
  education: z
    .array(
      z.object({
        school: atsText(640),
        degree: atsText(640),
        date: atsText(320),
      })
    )
    .max(30)
    .nullish(),
});
