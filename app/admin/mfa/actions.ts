"use server"

import { redirect } from "next/navigation"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { rateLimit } from "@/lib/rate-limit"
import { requireAdmin } from "@/lib/admin-guard"
import { encrypt, decrypt } from "@/lib/crypto"
import {
  generateBackupCodes,
  hashCode,
  setMfaCookie,
  verifyTotp,
} from "@/lib/mfa"
import type { MfaState } from "./types"

const setupSchema = z.object({
  token: z.string().min(10).max(500),
  code: z.string().regex(/^\d{6}$/),
})

export async function completeMfaSetup(
  _prev: MfaState,
  formData: FormData
): Promise<MfaState> {
  const user = await requireAdmin({ requireMfa: false })
  if (user.totpEnabled) redirect("/admin")

  const limit = rateLimit(`mfa-setup:${user.id}`, 5, 5 * 60_000)
  if (!limit.ok) {
    return { error: `Too many attempts. Try again in ${limit.retryAfter}s` }
  }

  const parsed = setupSchema.safeParse({
    token: formData.get("token"),
    code: String(formData.get("code") ?? "").replace(/\s/g, ""),
  })
  if (!parsed.success) return { error: "Enter the 6-digit code from your app" }

  let secret: string
  try {
    secret = decrypt(parsed.data.token)
  } catch {
    return { error: "Setup expired. Reload the page and scan the new QR code." }
  }

  if (!verifyTotp(secret, parsed.data.code)) {
    return { error: "That code is wrong. Check your phone's clock and try again." }
  }

  const codes = generateBackupCodes()
  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { totpSecret: encrypt(secret), totpEnabled: true },
    }),
    prisma.backupCode.deleteMany({ where: { userId: user.id } }),
    prisma.backupCode.createMany({
      data: codes.map((c) => ({ userId: user.id, codeHash: hashCode(c) })),
    }),
  ])

  await setMfaCookie(user.id)
  return { codes } // shown once, only the hashes are stored
}

export async function verifyMfa(
  _prev: MfaState,
  formData: FormData
): Promise<MfaState> {
  const user = await requireAdmin({ requireMfa: false })
  if (!user.totpEnabled || !user.totpSecret) redirect("/admin/mfa/setup")

  const limit = rateLimit(`mfa-verify:${user.id}`, 5, 5 * 60_000)
  if (!limit.ok) {
    return { error: `Too many attempts. Try again in ${limit.retryAfter}s` }
  }

  // Remove all spaces, because authenticator apps show "482 915"
  const input = String(formData.get("code") ?? "").replace(/\s/g, "")
  if (input.length < 6 || input.length > 20) {
    return { error: "Enter your 6-digit code or a backup code" }
  }

  let ok = false
  if (/^\d{6}$/.test(input)) {
    ok = verifyTotp(decrypt(user.totpSecret), input)
  } else {
    // updateMany makes "find and mark as used" a single atomic step
    const result = await prisma.backupCode.updateMany({
      where: { userId: user.id, codeHash: hashCode(input), usedAt: null },
      data: { usedAt: new Date() },
    })
    ok = result.count === 1
  }

  if (!ok) return { error: "Invalid code" }

  await setMfaCookie(user.id)
  redirect("/admin")
}