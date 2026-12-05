"use client"

import { useState } from "react"
import { signIn } from "next-auth/webauthn"

export default function AddPasskeyButton() {
  const [error, setError] = useState("")

  async function handleClick() {
    setError("")
    try {
      await signIn("passkey", { action: "register", redirectTo: "/dashboard" })
    } catch {
      setError("Could not add a passkey. It may have been cancelled.")
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={handleClick}
        className="rounded-lg border px-4 py-2 hover:bg-gray-100"
      >
        Add a passkey
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  )
}