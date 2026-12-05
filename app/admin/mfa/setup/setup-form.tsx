"use client"

import { useActionState } from "react"
import Link from "next/link"
import { completeMfaSetup } from "../actions"
import type { MfaState } from "../types"

export default function SetupForm({
  qr,
  secret,
  token,
}: {
  qr: string
  secret: string
  token: string
}) {
  const [state, formAction, pending] = useActionState<MfaState, FormData>(
    completeMfaSetup,
    {}
  )

  if (state.codes) {
    return (
      <div className="space-y-4">
        <p className="font-medium text-green-700">Two-factor authentication is on.</p>
        <p className="text-sm text-gray-700">
          Save these backup codes somewhere safe, like a password manager.
          Each works once if you lose your phone. They will not be shown again.
        </p>
        <ul className="grid grid-cols-2 gap-2 rounded border bg-gray-50 p-4 font-mono text-sm">
          {state.codes.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <Link href="/admin" className="inline-block rounded border px-4 py-2 hover:bg-gray-100">
          I saved them, continue
        </Link>
      </div>
    )
  }

  return (
    <form action={formAction} className="space-y-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={qr} alt="QR code for your authenticator app" width={200} height={200} />
      <p className="text-sm text-gray-600">
        Can&apos;t scan? Enter this key manually:{" "}
        <code className="break-all">{secret}</code>
      </p>

      <input type="hidden" name="token" value={token} />
      <input
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={7}
        placeholder="123456"
        required
        className="w-full rounded border p-3"
      />
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button disabled={pending} className="rounded bg-black px-4 py-2 text-white disabled:opacity-50">
        {pending ? "Checking..." : "Verify and turn on"}
      </button>
    </form>
  )
}