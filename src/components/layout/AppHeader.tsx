import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import ResumiLogo from "@/components/ui/ResumiLogo";

/** The signed-in header: home, help with setup, account. */
export default function AppHeader() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-line bg-white px-4 sm:px-6">
      <Link href="/dashboard" className="flex items-center gap-2 font-display text-xl font-bold">
        <ResumiLogo className="size-8" aria-hidden />
        Resumi
      </Link>
      <div className="flex items-center gap-2">
        <Link href="/setup" className="btn-quiet">
          AI setup
        </Link>
        <UserButton />
      </div>
    </header>
  );
}
