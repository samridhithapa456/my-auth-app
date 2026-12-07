import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { hashApiKey, KEY_PREFIX } from "@/lib/api-keys"
import { rateLimit } from "@/lib/rate-limit"

export type ApiUser = { id: string; via: "session" | "api-key" }

const REQUESTS_PER_MINUTE = 60

// Who is calling the API?
// 1. A personal API key:  Authorization: Bearer sk_live_...
// 2. Otherwise, the signed-in person (session cookie).
export async function getApiUser(request: Request): Promise<ApiUser | null> {
  const header = request.headers.get("authorization")

  if (header) {
    const [scheme, token] = header.split(" ")
    if (scheme?.toLowerCase() !== "bearer" || !token?.startsWith(KEY_PREFIX)) {
      return null
    }

    const record = await prisma.apiKey.findUnique({
      where: { keyHash: hashApiKey(token) },
    })
    if (!record || record.revokedAt) return null

    // Record usage, but at most once a minute so reads stay cheap
    const stale =
      !record.lastUsedAt || Date.now() - record.lastUsedAt.getTime() > 60_000
    if (stale) {
      await prisma.apiKey
        .update({ where: { id: record.id }, data: { lastUsedAt: new Date() } })
        .catch(() => {})
    }
    return { id: record.userId, via: "api-key" }
  }

  const session = await auth()
  const id = session?.user?.id
  return id ? { id, via: "session" } : null
}

// One call for every API route: sign-in check plus rate limit.
// Returns the user, or a ready-made error response to send back.
export async function authorizeApi(
  request: Request
): Promise<{ user: ApiUser } | { response: NextResponse }> {
  const user = await getApiUser(request)
  if (!user) {
    return {
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    }
  }

  const limit = rateLimit(`api:${user.id}`, REQUESTS_PER_MINUTE, 60_000)
  if (!limit.ok) {
    return {
      response: NextResponse.json(
        { error: `Too many requests. Try again in ${limit.retryAfter}s.` },
        { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
      ),
    }
  }

  return { user }
}
