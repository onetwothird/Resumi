# Resumi: resume creation only

## Intent
A stranger can use Resumi, or run their own copy, without getting lost.

## Approaches
- **A (chosen):** keep Clerk sign-in and Postgres. Saved resumes stay. Smaller change.
- B: no accounts, browser storage. Easier to self-host, but existing users lose access.
The owner asked the builder to decide; A was chosen.

## Goals
- Remove jobs, employer pages, applications, messages, notifications, payments,
  admin panel, roles, testimonials, public profiles and interview practice.
- Guided flow: Start (blank or PDF import) -> Details -> Experience -> Education ->
  Skills -> Summary -> Design -> Check & download. Live preview beside the form.
- AI is optional. Providers: Gemini, Claude, any OpenAI-compatible server
  (OpenAI, Ollama). Keys stay in server environment variables. A /setup page
  walks through configuration and can test the connection.
- Consistent, accessible, phone-friendly design.
- Automated unit and browser tests.
- Public repo (already MIT): rewritten README and setup guide.

## Non-goals / anti-goals
- No destructive database migration: unused tables and columns stay.
- No entering API keys in the browser.
- Do not test against the live Clerk instance or the production database.
- No invented claims (the "1000+ ATS systems" line goes).

## Existing bugs in scope
- Profile photo and its position are stripped by the save validator.
- No autosave.
- Formatted text shows as raw tags in form fields.
- Save and PDF-import routes return internal error detail to the client.
