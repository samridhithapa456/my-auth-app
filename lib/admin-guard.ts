import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { hasMfaCookie } from "@/lib/mfa"

export async function requireAdmin({ requireMfa = true } = {}) {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")

  // Always read the role from the database, never trust the cookie alone
  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (user?.role !== "ADMIN") redirect("/dashboard")

  if (requireMfa) {
    if (!user.totpEnabled) redirect("/admin/mfa/setup")
    if (!(await hasMfaCookie(user.id))) redirect("/admin/mfa/verify")
  }
  return user
}