import { NextResponse } from "next/server"
import { z } from "zod"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { generateApiKey } from "@/lib/api-keys"
import { rateLimit } from "@/lib/rate-limit"

// Managing keys needs a real sign-in (session cookie).
// An API key can never be used to create or revoke other keys.

const MAX_ACTIVE_KEYS = 5

const createSchema = z.object({
  name: z.string().trim().min(1, "Give the key a name").max(60, "Name is too long"),
})

const publicFields = {
  id: true,
  name: true,
  prefix: true,
  lastUsedAt: true,
  revokedAt: true,
  createdAt: true,
} as const

// GET /api/keys  ->  list my keys (never the secret)
export async function GET() {
  const session = await auth()
  const userId = session?.user?.id
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const keys = await prisma.apiKey.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: publicFields,
  })
  return NextResponse.json({ keys })
}

// POST /api/keys  { "name": "my laptop" }  ->  the secret is returned once
export async function POST(request: Request) {
  const session = await auth()
  const userId = session?.user?.id
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const limit = rateLimit(`create-key:${userId}`, 10, 60 * 60_000)
  if (!limit.ok) {
    return NextResponse.json(
      { error: `Too many keys created. Try again in ${limit.retryAfter}s.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    )
  }

  let json: unknown
  try {
    json = await request.json()
  } catch {
    return NextResponse.json({ error: "Send valid JSON" }, { status: 400 })
  }

  const parsed = createSchema.safeParse(json)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    )
  }

  const active = await prisma.apiKey.count({ where: { userId, revokedAt: null } })
  if (active >= MAX_ACTIVE_KEYS) {
    return NextResponse.json(
      { error: `You can have up to ${MAX_ACTIVE_KEYS} active keys. Revoke one first.` },
      { status: 400 }
    )
  }

  const { key, prefix, hash } = generateApiKey()
  const record = await prisma.apiKey.create({
    data: { userId, name: parsed.data.name, prefix, keyHash: hash },
    select: publicFields,
  })

  return NextResponse.json({ key: record, secret: key }, { status: 201 })
}
