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
    <form action={formAction} className="panel space-y-5 p-6">
      <div>
        <label htmlFor="code" className="mb-2 block text-sm font-semibold">
          Authenticator or backup code
        </label>
        <input
          id="code"
          name="code"
          autoComplete="one-time-code"
          placeholder="123456 or backup code"
          required
          className="field font-mono text-lg"
        />
      </div>
      {state.error && (
        <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      )}
      <button disabled={pending} className="btn btn-solid w-full">
        {pending ? "Checking..." : "Verify"}
      </button>
    </form>
  )
}
