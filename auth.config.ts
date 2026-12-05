import type { NextAuthConfig } from "next-auth"
import GitHub from "next-auth/providers/github"
import Google from "next-auth/providers/google"

export const authConfig = {
  providers: [GitHub, Google],
  pages: { signIn: "/login" },
  callbacks: {
    // Runs on every request to a protected route
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user
      const path = nextUrl.pathname

      if (path.startsWith("/admin")) {
        if (!isLoggedIn) return false // send to /login
        if (auth.user.role !== "ADMIN") {
          return Response.redirect(new URL("/dashboard", nextUrl))
        }
        return true
      }

      if (path.startsWith("/dashboard")) return isLoggedIn
      return true
    },
    // Copy the role from the database user into the token at login
    jwt({ token, user }) {
      if (user) token.role = user.role
      return token
    },
    // Copy id and role from the token into the session
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub
            if (token.role) session.user.role = token.role as "USER" | "ADMIN"
      return session
    },
  },
} satisfies NextAuthConfig