import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { getAiConfig, PROVIDER_NAMES } from "@/lib/ai";
import TestConnection from "./TestConnection";

export const metadata = { title: "Set up AI | Resumi" };
// Reads the server's settings on each request, not once at build time.
export const dynamic = "force-dynamic";

const PROVIDERS = [
  {
    name: "Google Gemini",
    note: "Has a free tier.",
    steps: ["Open aistudio.google.com/apikey and sign in.", "Choose Create API key and copy it."],
    env: "AI_PROVIDER=gemini\nGEMINI_API_KEY=your-key",
  },
  {
    name: "Anthropic Claude",
    note: "Paid per use.",
    steps: ["Open platform.claude.com and sign in.", "Under API keys, create a key and copy it."],
    env: "AI_PROVIDER=anthropic\nANTHROPIC_API_KEY=your-key",
  },
  {
    name: "OpenAI or another compatible service",
    note: "Set the model name your service offers.",
    steps: ["Create an API key with your service and copy it.", "Note the model name and, unless it is OpenAI, the base address."],
    env: "AI_PROVIDER=openai\nOPENAI_API_KEY=your-key\nAI_MODEL=model-name\n# Only if not OpenAI:\nOPENAI_BASE_URL=https://your-service/v1",
  },
  {
    name: "Ollama, on your own computer",
    note: "Free and private. Needs a capable machine.",
    steps: ["Install Ollama from ollama.com.", "In a terminal, run: ollama pull llama3.2"],
    env: "AI_PROVIDER=openai\nOPENAI_BASE_URL=http://localhost:11434/v1\nAI_MODEL=llama3.2",
  },
];

export default async function SetupPage() {
  const config = getAiConfig();
  const { userId } = await auth();

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <Link href={userId ? "/dashboard" : "/"} className="text-sm font-semibold text-pen underline">
        Back to Resumi
      </Link>
      <h1 className="mt-4 text-3xl font-bold">Set up AI</h1>
      <p className="mt-2 text-muted">
        AI is optional. It imports old PDFs, rewrites rough text and reviews your draft. Everything else works without it.
        These steps are for whoever runs this copy of Resumi.
      </p>
      <p className="mt-4 rounded-lg border border-line bg-white px-4 py-3 text-sm font-semibold">
        {config ? `AI is on, using ${PROVIDER_NAMES[config.provider]} (${config.model}).` : "AI is off: no provider is configured."}
      </p>

      <h2 className="mt-8 text-xl font-bold">1. Get a key from one provider</h2>
      <div className="mt-3 space-y-2">
        {PROVIDERS.map((provider) => (
          <details key={provider.name} className="rounded-xl border border-line bg-white">
            <summary className="min-h-12 cursor-pointer px-4 py-3 font-semibold">
              {provider.name} <span className="font-normal text-muted">{provider.note}</span>
            </summary>
            <div className="border-t border-line p-4">
              <ol className="list-decimal space-y-1 pl-5 text-sm">
                {provider.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <p className="mb-1 mt-3 text-sm">Then add these lines to your settings:</p>
              <pre className="overflow-x-auto rounded-lg bg-ink p-3 text-sm text-white">{provider.env}</pre>
            </div>
          </details>
        ))}
      </div>

      <h2 className="mt-8 text-xl font-bold">2. Save the settings and restart</h2>
      <p className="mt-2 text-sm">
        On your computer, put the lines in a file named <code>.env.local</code> in the project folder, then stop and start{" "}
        <code>npm run dev</code>. On a host such as Vercel, add them as environment variables and redeploy. Never put a key
        in your code or in a name starting with <code>NEXT_PUBLIC_</code>.
      </p>

      <h2 className="mt-8 text-xl font-bold">3. Check that it works</h2>
      <div className="mt-3">
        {userId ? (
          <TestConnection />
        ) : (
          <p className="text-sm">
            <Link href="/sign-in" className="font-semibold text-pen underline">
              Sign in
            </Link>{" "}
            to test the connection.
          </p>
        )}
      </div>
    </main>
  );
}
