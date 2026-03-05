import type { NextAuthConfig } from "next-auth"

// Edge-compatible auth config (no DB imports, used in middleware)
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user
      const protectedRoutes = ["/dashboard", "/cellar", "/wines"]
      const isProtected = protectedRoutes.some((route) => nextUrl.pathname.startsWith(route))
      const isAuthRoute = ["/login", "/register"].some((route) => nextUrl.pathname.startsWith(route))

      if (isProtected && !isLoggedIn) return false
      if (isAuthRoute && isLoggedIn) {
        return Response.redirect(new URL("/dashboard", nextUrl))
      }
      return true
    },
  },
} satisfies NextAuthConfig
