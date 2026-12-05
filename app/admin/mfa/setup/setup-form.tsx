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
      <div className="space-y-5">
        <p className="rounded-md bg-ok-soft px-4 py-3 font-medium text-ok">
          Two-factor authentication is on.
        </p>
        <p className="text-sm leading-6 text-muted">
          Save these backup codes somewhere safe, like a password manager.
          Each works once if you lose your phone. They will not be shown again.
        </p>
        <ul className="panel grid grid-cols-2 gap-x-4 gap-y-3 p-5 font-mono text-sm">
          {state.codes.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <Link href="/admin" className="btn btn-solid">
          I saved them, continue
        </Link>
      </div>
    )
  }

  return (
    <form action={formAction} className="panel space-y-6 p-6">
      <div className="flex flex-col items-start gap-5 sm:flex-row">
        {/* QR codes need a light background to scan, even in dark mode */}
        <div className="shrink-0 rounded-xl border border-line bg-white p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="QR code for your authenticator app" width={200} height={200} />
        </div>
        <p className="text-sm leading-6 text-muted">
          Can&apos;t scan? Enter this key manually:{" "}
          <code className="mt-2 block break-all rounded-md bg-sunken px-3 py-2 font-mono text-[13px] text-ink">
            {secret}
          </code>
        </p>
      </div>

      <input type="hidden" name="token" value={token} />
      <div>
        <label htmlFor="code" className="mb-2 block text-sm font-semibold">
          6-digit code
        </label>
        <input
          id="code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={7}
          placeholder="123456"
          required
          className="field font-mono text-lg tracking-[0.3em]"
        />
      </div>
      {state.error && (
        <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      )}
      <button disabled={pending} className="btn btn-solid w-full">
        {pending ? "Checking..." : "Verify and turn on"}
      </button>
    </form>
  )
}
