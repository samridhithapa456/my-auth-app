import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { authorizeApi } from "@/lib/api-auth"

const createSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120, "Title is too long"),
  body: z.string().max(2000, "Details are too long").optional(),
})

// GET /api/notes  ->  list my notes
export async function GET(request: Request) {
  const result = await authorizeApi(request)
  if ("response" in result) return result.response
  const { user } = result

  const notes = await prisma.note.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  })
  return NextResponse.json({ notes })
}

// POST /api/notes  ->  create a note   { "title": "...", "body": "..." }
export async function POST(request: Request) {
  const result = await authorizeApi(request)
  if ("response" in result) return result.response
  const { user } = result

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

  const note = await prisma.note.create({
    data: {
      userId: user.id,
      title: parsed.data.title,
      body: parsed.data.body ?? "",
    },
  })
  return NextResponse.json({ note }, { status: 201 })
}
