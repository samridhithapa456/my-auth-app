"use client"

import { useState } from "react"
import { signIn } from "next-auth/webauthn"

export default function PasskeySignIn() {
  const [error, setError] = useState("")

  async function handleClick() {
    setError("")
    try {
      await signIn("passkey", { redirectTo: "/dashboard" })
    } catch {
      setError("Passkey sign-in was cancelled or failed. Try again.")
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        className="w-full rounded-lg border p-3 hover:bg-gray-100"
      >
        Sign in with a passkey
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  )
}