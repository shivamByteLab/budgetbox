import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  async function middleware(req) {
    // Example: allow public pages
    const publicPaths = ["/signin","/"];
    if (publicPaths.some(path => req.nextUrl.pathname.startsWith(path))) {
      return NextResponse.next();
    }
  },
  {
    // Redirect unauthenticated users to login
    pages: {
      signIn: "/signin",
    },
  }
);

export const config = {
  matcher: ["/api/user/:path*"], // protect these routes
};
