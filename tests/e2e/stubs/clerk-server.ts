/**
 * Test-only stand-in for @clerk/nextjs/server (see next.config.ts). Everyone is
 * "user_e2e" unless the e2e_user cookie says otherwise ("none" = signed out).
 */
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";

async function userId() {
  const chosen = (await cookies()).get("e2e_user")?.value;
  if (chosen === "none") return null;
  return chosen ?? "user_e2e";
}

export async function auth() {
  return { userId: await userId(), redirectToSignIn: (): never => redirect("/sign-in") };
}

export async function currentUser() {
  const id = await userId();
  if (!id) return null;
  return {
    id,
    firstName: "Test",
    lastName: "Person",
    primaryEmailAddressId: "email_1",
    emailAddresses: [{ id: "email_1", emailAddress: `${id}@example.test` }],
  };
}

export function clerkMiddleware() {
  return () => NextResponse.next();
}
