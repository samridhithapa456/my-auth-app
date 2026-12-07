import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { authorizeApi } from "@/lib/api-auth"

type Ctx = { params: Promise<{ id: string }> }

const updateSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required").max(120, "Title is too long").optional(),
    body: z.string().max(2000, "Details are too long").optional(),
    done: z.boolean().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: "Nothing to update" })

// GET /api/notes/:id
export async function GET(request: Request, { params }: Ctx) {
  const result = await authorizeApi(request)
  if ("response" in result) return result.response
  const { user } = result

  const { id } = await params
  // userId in the filter means nobody can read someone else's note
  const note = await prisma.note.findFirst({ where: { id, userId: user.id } })
  if (!note) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json({ note })
}

// PATCH /api/notes/:id   { "done": true }  (any of title, body, done)
export async function PATCH(request: Request, { params }: Ctx) {
  const result = await authorizeApi(request)
  if ("response" in result) return result.response
  const { user } = result

  const { id } = await params

  let json: unknown
  try {
    json = await request.json()
  } catch {
    return NextResponse.json({ error: "Send valid JSON" }, { status: 400 })
  }

  const parsed = updateSchema.safeParse(json)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    )
  }

  const updated = await prisma.note.updateMany({
    where: { id, userId: user.id },
    data: parsed.data,
  })
  if (updated.count === 0) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const note = await prisma.note.findFirst({ where: { id, userId: user.id } })
  return NextResponse.json({ note })
}

// DELETE /api/notes/:id
export async function DELETE(request: Request, { params }: Ctx) {
  const result = await authorizeApi(request)
  if ("response" in result) return result.response
  const { user } = result

  const { id } = await params
  const deleted = await prisma.note.deleteMany({ where: { id, userId: user.id } })
  if (deleted.count === 0) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json({ ok: true })
}
