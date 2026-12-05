import { redirect } from "next/navigation"
import { requireAdmin } from "@/lib/admin-guard"
import { hasMfaCookie } from "@/lib/mfa"
import VerifyForm from "./verify-form"

export default async function MfaVerifyPage() {
  const user = await requireAdmin({ requireMfa: false })
  if (!user.totpEnabled) redirect("/admin/mfa/setup")
  if (await hasMfaCookie(user.id)) redirect("/admin")

  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-2xl font-semibold">Two-factor check</h1>
      <p className="mb-6 text-gray-600">
        Enter the 6-digit code from your authenticator app, or one of your
        backup codes.
      </p>
      <VerifyForm />
    </main>
  )
}