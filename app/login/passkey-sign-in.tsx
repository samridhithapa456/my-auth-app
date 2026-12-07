"use client"

import { useState } from "react"
import { signIn } from "next-auth/webauthn"
import { KeyIcon } from "../components/icons"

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
        className="btn btn-solid w-full"
      >
        <KeyIcon />
        Sign in with a passkey
      </button>
      {error && (
        <p role="alert" className="mt-3 rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
