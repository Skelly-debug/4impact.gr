import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

// NOTE: with a `src/` directory Next.js only loads middleware from
// `src/middleware.ts` (a root-level middleware.ts is silently ignored).
export default withAuth(
  function middleware(req) {
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => token != null,
    },
    pages: {
      // The sign-in page lives at /auth (there is no /auth/signin route).
      signIn: "/auth",
    },
  }
);

export const config = {
  matcher: [
    // /api/articles is NOT listed on purpose: GET must stay public for the
    // blog. Its POST/PUT/DELETE handlers check the session themselves.
    "/api/admin/:path*", // Admin analytics API routes
    "/admin/:path*", // Admin pages
  ],
};
