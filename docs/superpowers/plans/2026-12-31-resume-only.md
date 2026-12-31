# Resume-only Implementation Plan

**Goal:** turn Resumi into a tested, open-source, resume-only builder.
**Spec:** ../specs/2026-12-31-resume-only-design.md
**Execution:** inline, on branch `feat/resume-only`.

## Global constraints
- Read `node_modules/next/dist/docs/` before using Next APIs.
- No destructive migration. No live keys or production data in tests.
- Test first for pure logic. Commit after each task.

## Review focus
- Formatted or multi-line text survives a form edit and cannot inject HTML.
- Edits made while a save is in flight are saved afterwards, not lost.
- No AI key configured: builder works, AI buttons explain how to set it up.
- A large photo saves (downscaled) instead of failing or vanishing.
- Old bookmarks to removed pages land somewhere useful.

## Tasks
1. **Tooling:** vitest (`npm test`), Playwright (`npm run test:e2e`).
2. **Text bridge:** `src/lib/rich-text.ts`: `toPlainText(html): string`,
   `fromPlainText(text): string` (escapes; keeps newlines). Tests in `tests/`.
3. **AI providers:** `src/lib/ai/{config,index,gemini,anthropic,openai}.ts`.
   `getAiConfig(env) -> {provider, model, ...} | null`;
   `generate({prompt, schema?, pdf?}) -> Promise<string>`; `AiNotConfiguredError`.
   Routes rewrite/analyze/parse-pdf use it; `GET/POST /api/ai/status` (POST tests,
   signed-in, rate limited). Unit tests for selection and request shapes.
4. **Data:** photo fields in `resumePayloadSchema`; `src/lib/autosave.ts`
   `createAutosaver({save, delayMs, onState})` with `schedule()`, `flush()`,
   `dispose()`. Tests for in-flight edits and failures.
5. **Removal:** delete non-resume pages, APIs, components, libs; simplify
   `proxy.ts`; redirects in `next.config.ts` for removed URLs.
6. **UI:** shared tokens; wizard editor (`src/components/features/resume/steps/`);
   dashboard with Blank / Import start; landing; `/setup`.
7. **Docs:** README, SETUP, CONTRIBUTING, `.env.example`; delete stale files.
8. **Verify:** lint, typecheck, unit, build, browser run on a throwaway database
   and throwaway Clerk dev instance; accessibility check; review the diff.
9. **Publish:** merge into `main`, push.
