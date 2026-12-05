"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { rateLimit } from "@/lib/rate-limit"

const changeRoleSchema = z.object({
  userId: z.string().min(1).max(100),
  role: z.enum(["USER", "ADMIN"]),
})

export async function changeUserRole(formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) throw new Error("Not signed in")

  // Check the role in the database, not only in the cookie
  const actor = await prisma.user.findUnique({
    where: { id: session.user.id },
  })
  if (actor?.role !== "ADMIN") throw new Error("Forbidden")

  // Max 10 role changes per minute per admin
  const limit = rateLimit(`change-role:${actor.id}`, 10, 60_000)
  if (!limit.ok) {
    throw new Error(`Too many requests. Try again in ${limit.retryAfter}s`)
  }

  const parsed = changeRoleSchema.safeParse({
    userId: formData.get("userId"),
    role: formData.get("role"),
  })
  if (!parsed.success) {
    console.error("Invalid role change input:", parsed.error.issues)
    console.error("Raw form data:", Object.fromEntries(formData))
    throw new Error("Invalid input")
  }
  const { userId: targetId, role: newRole } = parsed.data

  if (targetId === actor.id) {
    throw new Error("You cannot change your own role")
  }

  const target = await prisma.user.findUnique({ where: { id: targetId } })
  if (!target) throw new Error("User not found")
  if (target.role === newRole) return

  // Update the role and write the audit entry together, or neither
  await prisma.$transaction([
    prisma.user.update({
      where: { id: targetId },
      data: { role: newRole },
    }),
    prisma.auditLog.create({
      data: {
        actorId: actor.id,
        actorEmail: actor.email,
        targetId: target.id,
        targetEmail: target.email,
        fromRole: target.role,
        toRole: newRole,
      },
    }),
  ])

  revalidatePath("/admin")
}