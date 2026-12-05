import { redirect } from "next/navigation"
import { requireAdmin } from "@/lib/admin-guard"
import { encrypt } from "@/lib/crypto"
import { newSecret, qrFor } from "@/lib/mfa"
import AppShell from "../../../components/app-shell"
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
    <AppShell size="narrow">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">
        Set up two-factor authentication
      </h1>
      <p className="mt-3 mb-8 leading-7 text-muted">
        Admins must use an authenticator app. Scan the QR code with Google
        Authenticator, Microsoft Authenticator or Authy, then enter the
        6-digit code it shows.
      </p>
      <SetupForm qr={qr} secret={secret} token={token} />
    </AppShell>
  )
}
