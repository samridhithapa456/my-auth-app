import { redirect } from "next/navigation"
import { requireAdmin } from "@/lib/admin-guard"
import { hasMfaCookie } from "@/lib/mfa"
import AppShell from "../../../components/app-shell"
import VerifyForm from "./verify-form"

export default async function MfaVerifyPage() {
  const user = await requireAdmin({ requireMfa: false })
  if (!user.totpEnabled) redirect("/admin/mfa/setup")
  if (await hasMfaCookie(user.id)) redirect("/admin")

  return (
    <AppShell size="narrow">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">
        Two-factor check
      </h1>
      <p className="mt-3 mb-8 leading-7 text-muted">
        Enter the 6-digit code from your authenticator app, or one of your
        backup codes.
      </p>
      <VerifyForm />
    </AppShell>
  )
}
