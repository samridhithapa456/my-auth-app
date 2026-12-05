"use client"

import { useActionState } from "react"
import { verifyMfa } from "../actions"
import type { MfaState } from "../types"

export default function VerifyForm() {
  const [state, formAction, pending] = useActionState<MfaState, FormData>(
    verifyMfa,
    {}
  )

  return (
    <form action={formAction} className="space-y-4">
      <input
        name="code"
        autoComplete="one-time-code"
        placeholder="123456 or backup code"
        required
        className="w-full rounded border p-3"
      />
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button disabled={pending} className="rounded bg-black px-4 py-2 text-white disabled:opacity-50">
        {pending ? "Checking..." : "Verify"}
      </button>
    </form>
  )
}