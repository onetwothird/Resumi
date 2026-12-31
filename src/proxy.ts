import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

/** Pages that need a signed-in user. API routes check auth() themselves. */
const isPrivatePage = createRouteMatcher(["/dashboard(.*)", "/resume(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (!isPrivatePage(req)) return;
  const { userId, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn({ returnBackUrl: req.url });
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};
