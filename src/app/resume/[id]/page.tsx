import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import Editor from "@/components/features/resume/Editor";
import { getAiConfig } from "@/lib/ai";
import prisma from "@/lib/prisma";
import { normalizeLoadedResume } from "@/lib/resume-data";

export default async function ResumePage({ params }: { params: Promise<{ id: string }> }) {
  const { userId, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn();

  const { id } = await params;
  const resume = await prisma.resume.findFirst({ where: { id, userId } });
  // An editor that opened blank for a missing resume would save over nothing.
  if (!resume) notFound();

  return (
    <Editor
      key={id}
      id={id}
      initial={normalizeLoadedResume(resume as unknown as Record<string, unknown>)}
      aiEnabled={getAiConfig() !== null}
    />
  );
}
