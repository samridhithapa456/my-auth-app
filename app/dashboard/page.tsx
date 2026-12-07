import Link from "next/link"
import { auth, signOut } from "@/auth"
import { prisma } from "@/lib/prisma"
import { clearMfaCookie } from "@/lib/mfa"
import AppShell from "../components/app-shell"
import RoleBadge from "../components/role-badge"
import AddPasskeyButton from "./add-passkey-button"
import Notes from "./notes"
import ApiKeys from "./api-keys"
import SecurityOverview from "./security-overview"

export default async function Dashboard() {
  const session = await auth()
  const userId = session?.user?.id

  const passkeyCount = userId
    ? await prisma.authenticator.count({ where: { userId } })
    : 0

  const noteRows = userId
    ? await prisma.note.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
      })
    : []
  const initialNotes = noteRows.map((n) => ({
    id: n.id,
    title: n.title,
    body: n.body,
    done: n.done,
    createdAt: n.createdAt.toISOString(),
  }))

  const keyRows = userId
    ? await prisma.apiKey.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
      })
    : []
  const initialKeys = keyRows.map((k) => ({
    id: k.id,
    name: k.name,
    prefix: k.prefix,
    lastUsedAt: k.lastUsedAt ? k.lastUsedAt.toISOString() : null,
    revokedAt: k.revokedAt ? k.revokedAt.toISOString() : null,
    createdAt: k.createdAt.toISOString(),
  }))

  const accountRows = userId
    ? await prisma.account.findMany({
        where: { userId },
        select: { provider: true },
      })
    : []
  const loginRows = userId
    ? await prisma.loginEvent.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 8,
      })
    : []
  const me = userId
    ? await prisma.user.findUnique({
        where: { id: userId },
        select: { totpEnabled: true },
      })
    : null

  const methods = Array.from(new Set(accountRows.map((a) => a.provider)))
  if (passkeyCount > 0 && !methods.includes("passkey")) methods.push("passkey")
  const recentLogins = loginRows.map((l) => ({
    id: l.id,
    provider: l.provider,
    createdAt: l.createdAt.toISOString(),
  }))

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

        <section className="panel p-6 md:col-span-2">
          <h2 className="font-display text-lg font-bold">Security overview</h2>
          <p className="mt-1 text-sm text-muted">
            How you sign in, and your latest sign-ins.
          </p>
          <SecurityOverview
            role={session?.user?.role}
            methods={methods}
            passkeyCount={passkeyCount}
            mfaEnabled={me?.totpEnabled ?? false}
            events={recentLogins}
          />
        </section>

        <section className="panel p-6 md:col-span-2">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-lg font-bold">Notes</h2>
            <p className="text-sm text-muted">
              Also available as a REST API at <code className="font-mono">/api/notes</code>
            </p>
          </div>
          <Notes initialNotes={initialNotes} />
        </section>

        <section className="panel p-6 md:col-span-2">
          <h2 className="font-display text-lg font-bold">API keys</h2>
          <p className="mt-1 text-sm text-muted">
            Personal keys let scripts and other apps use your notes API without a browser sign-in.
          </p>
          <ApiKeys initialKeys={initialKeys} />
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
