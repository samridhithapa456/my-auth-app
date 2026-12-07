"use client"

import { useState } from "react"
import type { FormEvent } from "react"

export type NoteDTO = {
  id: string
  title: string
  body: string
  done: boolean
  createdAt: string
}

export default function Notes({ initialNotes }: { initialNotes: NoteDTO[] }) {
  const [notes, setNotes] = useState<NoteDTO[]>(initialNotes)
  const [title, setTitle] = useState("")
  const [body, setBody] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function addNote(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError("")
    setBusy(true)
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? "Could not add the note.")
        return
      }
      setNotes((prev) => [data.note as NoteDTO, ...prev])
      setTitle("")
      setBody("")
    } catch {
      setError("Network error. Try again.")
    } finally {
      setBusy(false)
    }
  }

  async function toggle(note: NoteDTO) {
    setError("")
    const next = !note.done
    setNotes((prev) => prev.map((n) => (n.id === note.id ? { ...n, done: next } : n)))
    try {
      const res = await fetch(`/api/notes/${note.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: next }),
      })
      if (!res.ok) throw new Error("failed")
    } catch {
      setNotes((prev) => prev.map((n) => (n.id === note.id ? { ...n, done: note.done } : n)))
      setError("Could not update the note.")
    }
  }

  async function remove(note: NoteDTO) {
    setError("")
    try {
      const res = await fetch(`/api/notes/${note.id}`, { method: "DELETE" })
      if (!res.ok) throw new Error("failed")
      setNotes((prev) => prev.filter((n) => n.id !== note.id))
    } catch {
      setError("Could not delete the note.")
    }
  }

  return (
    <div>
      <form onSubmit={addNote} className="mt-5 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          maxLength={120}
          required
          aria-label="Note title"
          className="field"
        />
        <input
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Details (optional)"
          maxLength={2000}
          aria-label="Note details"
          className="field"
        />
        <button disabled={busy} className="btn btn-solid h-12">
          {busy ? "Adding..." : "Add note"}
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-3 rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}

      {notes.length === 0 ? (
        <p className="mt-6 rounded-xl bg-sunken px-4 py-6 text-center text-sm text-muted">
          No notes yet. Add your first one above.
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-line">
          {notes.map((n) => (
            <li key={n.id} className="flex items-start gap-3 py-3">
              <input
                type="checkbox"
                checked={n.done}
                onChange={() => toggle(n)}
                aria-label={`Mark "${n.title}" as done`}
                className="mt-1 size-4 shrink-0 cursor-pointer accent-[var(--brand)]"
              />
              <div className="min-w-0 flex-1">
                <p className={`font-medium ${n.done ? "text-muted line-through" : ""}`}>
                  {n.title}
                </p>
                {n.body && <p className="mt-0.5 text-sm text-muted">{n.body}</p>}
              </div>
              <button
                type="button"
                onClick={() => remove(n)}
                className="btn btn-outline btn-sm text-danger"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
