import NextAuth from "next-auth"
import Passkey from "next-auth/providers/passkey"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { prisma } from "@/lib/prisma"
import { authConfig } from "./auth.config"

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [...authConfig.providers, Passkey],
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  experimental: { enableWebAuthn: true },
  events: {
    // Remember every successful sign-in so people can review their activity.
    // A failure here must never block the login itself.
    async signIn({ user, account }) {
      if (!user?.id) return
      try {
        await prisma.loginEvent.create({
          data: { userId: user.id, provider: account?.provider ?? "unknown" },
        })
      } catch (error) {
        console.error("Could not record sign-in", error)
      }
    },
  },
})
