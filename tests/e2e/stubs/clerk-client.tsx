/** Test-only stand-in for @clerk/nextjs (see next.config.ts). */
export function ClerkProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function UserButton() {
  return (
    <button type="button" aria-label="Account">
      T
    </button>
  );
}

export function SignIn() {
  return <h1>Sign in (test)</h1>;
}

export function SignUp() {
  return <h1>Sign up (test)</h1>;
}
