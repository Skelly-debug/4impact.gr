import { createHash, timingSafeEqual } from "crypto";
import CredentialsProvider from "next-auth/providers/credentials";
import { getClientIp, hit, isBlocked, reset } from "@/lib/rate-limit";

// Login throttling: after MAX_FAILURES failed attempts from one IP, or against
// one username, further attempts are refused until the window expires.
const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;

// Constant-time comparison. Hashing first gives equal-length buffers, so
// neither the length nor the content of the secret leaks through timing.
function safeEqual(a, b) {
  const ha = createHash("sha256").update(String(a ?? "")).digest();
  const hb = createHash("sha256").update(String(b ?? "")).digest();
  return timingSafeEqual(ha, hb);
}

// Shared NextAuth config. Lives outside the route file so API routes can
// import it for `getServerSession(authOptions)` (Next.js only allows HTTP
// method exports from a route.js file).
export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        const adminUser = process.env.ADMIN_USERNAME;
        const adminPass = process.env.ADMIN_PASSWORD;
        if (!adminUser || !adminPass) return null;

        const username = String(credentials?.username ?? "").slice(0, 200);
        const password = String(credentials?.password ?? "").slice(0, 500);

        const ipKey = `login:ip:${getClientIp(req?.headers)}`;
        const userKey = `login:user:${username.toLowerCase()}`;

        if (isBlocked(ipKey, MAX_FAILURES) || isBlocked(userKey, MAX_FAILURES)) {
          return null;
        }

        // Evaluate both so timing does not reveal which one was wrong.
        const userOk = safeEqual(username, adminUser);
        const passOk = safeEqual(password, adminPass);

        if (userOk && passOk) {
          reset(ipKey);
          reset(userKey);
          return { id: "1", name: "Admin" };
        }

        hit(ipKey, { limit: MAX_FAILURES, windowMs: WINDOW_MS });
        hit(userKey, { limit: MAX_FAILURES, windowMs: WINDOW_MS });
        return null;
      },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/auth",
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 1 day
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      return session;
    },
  },
};
