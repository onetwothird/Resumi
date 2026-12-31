import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { Plus } from "lucide-react";
import ResumeList from "@/components/features/dashboard/ResumeList";
import AppHeader from "@/components/layout/AppHeader";
import prisma from "@/lib/prisma";

export default async function DashboardPage() {
  const { userId, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn();

  const resumes = await prisma.resume.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    // Leave the large JSON columns (experience, photo) in the database.
    select: { id: true, title: true, updatedAt: true, completionProgress: true },
  });

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold">My resumes</h1>
          {resumes.length > 0 && (
            <Link href="/resume/new" className="btn-primary">
              <Plus size={18} /> New resume
            </Link>
          )}
        </div>
        <ResumeList
          resumes={resumes.map((r) => ({
            id: r.id,
            title: r.title,
            updatedAt: r.updatedAt.toISOString(),
            percentage: (r.completionProgress as { percentage?: number } | null)?.percentage ?? 0,
          }))}
        />
      </main>
    </>
  );
}
