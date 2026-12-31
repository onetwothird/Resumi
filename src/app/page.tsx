import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import SamplePreview from "@/components/features/resume/SamplePreview";
import ResumiLogo from "@/components/ui/ResumiLogo";
import { STEPS } from "@/lib/steps";

const REPO = "https://github.com/onetwothird/Resumi";

export default async function LandingPage() {
  const { userId } = await auth();
  if (userId) redirect("/dashboard");

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <span className="flex items-center gap-2 font-display text-xl font-bold">
          <ResumiLogo className="size-8" aria-hidden />
          Resumi
        </span>
        <Link href="/sign-in" className="btn-quiet">
          Sign in
        </Link>
      </header>

      <main className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-8 lg:grid-cols-[1fr_auto] lg:py-14">
        <div>
          <h1 className="max-w-xl text-4xl font-extrabold leading-tight sm:text-6xl">
            Your resume, <span className="marker">one section at a time</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted">
            Answer plain questions, watch the page fill in beside you, then download a PDF. Free and open source.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/sign-up" className="btn-primary min-h-12 px-6 text-base">
              Build my resume
            </Link>
            <a href={REPO} className="btn-secondary min-h-12 px-6 text-base">
              View the code
            </a>
          </div>
          <ol className="mt-10 flex max-w-lg flex-wrap gap-x-5 gap-y-2 text-sm font-semibold" aria-label="The steps">
            {STEPS.map((step, i) => (
              <li key={step.id}>
                {i + 1}. {step.label}
              </li>
            ))}
          </ol>
        </div>
        <div className="flex justify-center">
          <SamplePreview />
        </div>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-2 px-4 py-8 text-sm text-muted">
        <a href={`${REPO}/blob/main/LICENSE`} className="underline">
          MIT licensed
        </a>
        <Link href="/setup" className="underline">
          Run your own copy
        </Link>
      </footer>
    </div>
  );
}
