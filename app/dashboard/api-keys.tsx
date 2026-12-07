"use client"

import { useState } from "react"
import type { FormEvent } from "react"
import Link from "next/link"

export type ApiKeyDTO = {
  id: string
  name: string
  prefix: string
  lastUsedAt: string | null
  revokedAt: string | null
  createdAt: string
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "UTC",
})

export default function ApiKeys({ initialKeys }: { initialKeys: ApiKeyDTO[] }) {
  const [keys, setKeys] = useState<ApiKeyDTO[]>(initialKeys)
  const [name, setName] = useState("")
  const [secret, setSecret] = useState("")
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function createKey(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError("")
    setCopied(false)
    setBusy(true)
    try {
      const res = await fetch("/api/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? "Could not create the key.")
        return
      }
      setKeys((prev) => [data.key as ApiKeyDTO, ...prev])
      setSecret(data.secret as string)
      setName("")
    } catch {
      setError("Network error. Try again.")
    } finally {
      setBusy(false)
    }
  }

  async function revoke(key: ApiKeyDTO) {
    setError("")
    try {
      const res = await fetch(`/api/keys/${key.id}`, { method: "DELETE" })
      if (!res.ok) throw new Error("failed")
      setKeys((prev) =>
        prev.map((k) => (k.id === key.id ? { ...k, revokedAt: new Date().toISOString() } : k))
      )
    } catch {
      setError("Could not revoke the key.")
    }
  }

  async function copySecret() {
    try {
      await navigator.clipboard.writeText(secret)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div>
      <form onSubmit={createKey} className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Key name, for example My laptop"
          maxLength={60}
          required
          aria-label="Key name"
          className="field"
        />
        <button disabled={busy} className="btn btn-solid h-12">
          {busy ? "Creating..." : "Create key"}
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-3 rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}

      {secret && (
        <div className="mt-5 rounded-xl border border-line bg-sunken p-4">
          <p className="text-sm font-semibold">Copy your new key now</p>
          <p className="mt-1 text-sm text-muted">
            For your safety it is shown only once. If you lose it, revoke it and create a new one.
          </p>
          <code className="mt-3 block rounded-md bg-surface px-3 py-2 font-mono text-sm break-all">
            {secret}
          </code>
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" onClick={copySecret} className="btn btn-outline btn-sm">
              {copied ? "Copied" : "Copy key"}
            </button>
            <button type="button" onClick={() => setSecret("")} className="btn btn-outline btn-sm">
              I have saved it
            </button>
          </div>
        </div>
      )}

      {keys.length === 0 ? (
        <p className="mt-6 rounded-xl bg-sunken px-4 py-6 text-center text-sm text-muted">
          No keys yet. Create one to call the API from a script or another app.
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-line">
          {keys.map((k) => (
            <li key={k.id} className="flex flex-wrap items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className={`font-medium ${k.revokedAt ? "text-muted line-through" : ""}`}>
                  {k.name}
                </p>
                <p className="mt-0.5 text-sm text-muted">
                  <span className="font-mono">{k.prefix}…</span>
                  {" · "}
                  Created {dateFormat.format(new Date(k.createdAt))}
                  {" · "}
                  {k.lastUsedAt
                    ? `Last used ${dateFormat.format(new Date(k.lastUsedAt))}`
                    : "Never used"}
                </p>
              </div>
              {k.revokedAt ? (
                <span className="text-sm text-muted">Revoked</span>
              ) : (
                <button
                  type="button"
                  onClick={() => revoke(k)}
                  className="btn btn-outline btn-sm text-danger"
                >
                  Revoke
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <p className="mt-5 text-sm text-muted">
        Send a key as <code className="font-mono">Authorization: Bearer YOUR_KEY</code>. See the{" "}
        <Link href="/docs" className="font-semibold text-brand underline underline-offset-2">
          API documentation
        </Link>
        .
      </p>
    </div>
  )
}
