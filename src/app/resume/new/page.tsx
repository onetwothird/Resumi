import { auth } from "@clerk/nextjs/server";
import AppHeader from "@/components/layout/AppHeader";
import { getAiConfig } from "@/lib/ai";
import StartOptions from "./StartOptions";

export default async function NewResumePage() {
  const { userId, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn();

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-2xl px-4 py-10">
        <h1 className="text-3xl font-bold">How do you want to start?</h1>
        <p className="mb-8 mt-2 text-muted">You can change everything later.</p>
        <StartOptions aiEnabled={getAiConfig() !== null} />
      </main>
    </>
  );
}

// Reads the AI settings on each request, not once at build time.
export const dynamic = "force-dynamic";
