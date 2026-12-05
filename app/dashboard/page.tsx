import Link from "next/link"
import { auth, signOut } from "@/auth"
import { prisma } from "@/lib/prisma"
import { clearMfaCookie } from "@/lib/mfa"
import AppShell from "../components/app-shell"
import RoleBadge from "../components/role-badge"
import AddPasskeyButton from "./add-passkey-button"

export default async function Dashboard() {
  const session = await auth()
  const passkeyCount = session?.user?.id
    ? await prisma.authenticator.count({ where: { userId: session.user.id } })
    : 0

  const initial = (session?.user?.name ?? session?.user?.email ?? "?")
    .charAt(0)
    .toUpperCase()

  return (
    <AppShell
      actions={
        <form
          action={async () => {
            "use server"
            await clearMfaCookie()
            await signOut({ redirectTo: "/login" })
          }}
        >
          <button className="btn btn-outline btn-sm">Sign out</button>
        </form>
      }
    >
      <div className="flex items-center gap-5">
        <div
          aria-hidden="true"
          className="grid size-16 shrink-0 place-items-center rounded-2xl bg-brand font-display text-2xl font-bold text-brand-ink"
        >
          {initial}
        </div>
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-extrabold tracking-tight">
            Welcome, {session?.user?.name}
          </h1>
          <p className="truncate text-muted">{session?.user?.email}</p>
        </div>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <section className="panel p-6">
          <h2 className="font-display text-lg font-bold">Account</h2>
          <dl className="mt-4 divide-y divide-line text-sm">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-muted">Role</dt>
              <dd>
                <RoleBadge role={session?.user?.role} />
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-muted">Email</dt>
              <dd className="truncate font-medium">{session?.user?.email}</dd>
            </div>
          </dl>
        </section>

        <section className="panel p-6">
          <h2 className="font-display text-lg font-bold">Passkeys</h2>
          <p className="mt-4 flex items-baseline gap-3">
            <span className="font-display text-5xl font-extrabold leading-none">
              {passkeyCount}
            </span>
            <span className="text-sm text-muted">Passkeys registered</span>
          </p>
          <p className="mt-3 text-sm text-muted">
            Sign in with a fingerprint, face unlock or device PIN.
          </p>
          <AddPasskeyButton />
        </section>

        {session?.user?.role === "ADMIN" && (
          <section className="rounded-2xl bg-panel p-6 text-panel-ink md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold">Admin panel</h2>
                <p className="mt-1 text-sm text-panel-ink/70">
                  Manage users and roles. You will be asked for an authenticator code.
                </p>
              </div>
              <Link
                href="/admin"
                className="btn bg-brass text-[#12262d] hover:bg-brass/90"
              >
                Open admin panel
              </Link>
            </div>
          </section>
        )}
      </div>
    </AppShell>
  )
}
