import { redirect } from "next/navigation"
import { requireAdmin } from "@/lib/admin-guard"
import { encrypt } from "@/lib/crypto"
import { newSecret, qrFor } from "@/lib/mfa"
import SetupForm from "./setup-form"

export default async function MfaSetupPage() {
  const user = await requireAdmin({ requireMfa: false })
  if (user.totpEnabled) redirect("/admin")

  // Nothing is saved until the admin proves the app works.
  // The secret travels in an encrypted, tamper-proof token.
  const secret = newSecret()
  const token = encrypt(secret)
  const qr = await qrFor(secret, user.email ?? user.id)

  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-2xl font-semibold">Set up two-factor authentication</h1>
      <p className="mb-6 text-gray-600">
        Admins must use an authenticator app. Scan the QR code with Google
        Authenticator, Microsoft Authenticator or Authy, then enter the
        6-digit code it shows.
      </p>
      <SetupForm qr={qr} secret={secret} token={token} />
    </main>
  )
}