"use client"

import { useState } from "react"
import { signIn } from "next-auth/webauthn"
import { KeyIcon } from "../components/icons"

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
    <div className="mt-6">
      <button
        type="button"
        onClick={handleClick}
        className="btn btn-outline"
      >
        <KeyIcon />
        Add a passkey
      </button>
      {error && (
        <p role="alert" className="mt-3 rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
