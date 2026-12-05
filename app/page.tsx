import Link from "next/link"
import Brand from "./components/brand"
import { CheckIcon } from "./components/icons"

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
        <Brand />
        <Link href="/login" className="btn btn-outline btn-sm">
          Sign in
        </Link>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-16 px-5 py-14 sm:px-8 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h1 className="font-display text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
            Sign in with a key, not a password.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-muted">
            Use Google, GitHub or a passkey. Admins add an authenticator app,
            and every role change is written to an audit log.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/login" className="btn btn-solid h-12 px-6 text-base">
              Sign in
            </Link>
            <Link href="/dashboard" className="btn btn-outline h-12 px-6 text-base">
              Open dashboard
            </Link>
          </div>
        </div>

        {/* Two access cards: what each role can open */}
        <div className="grid gap-6 sm:grid-cols-2 lg:pb-10">
          <article className="panel p-6 lg:-rotate-2">
            <span className="mx-auto mb-6 block h-2 w-12 rounded-full bg-sunken" />
            <h2 className="font-display text-xl font-bold">User</h2>
            <p className="mt-1 text-sm text-muted">Every new account starts here.</p>
            <ul className="mt-5 space-y-3 text-sm">
              <li className="flex items-center gap-2.5"><span className="text-ok"><CheckIcon /></span>Personal dashboard</li>
              <li className="flex items-center gap-2.5"><span className="text-ok"><CheckIcon /></span>Add passkeys</li>
            </ul>
          </article>

          <article className="rounded-2xl bg-panel p-6 text-panel-ink shadow-lg lg:translate-y-8 lg:rotate-2">
            <span className="mx-auto mb-6 block h-2 w-12 rounded-full bg-white/15" />
            <h2 className="font-display text-xl font-bold">Admin</h2>
            <p className="mt-1 text-sm text-panel-ink/70">Needs a code from your authenticator app.</p>
            <ul className="mt-5 space-y-3 text-sm">
              <li className="flex items-center gap-2.5"><span className="text-brass"><CheckIcon /></span>Everything a user can do</li>
              <li className="flex items-center gap-2.5"><span className="text-brass"><CheckIcon /></span>Admin panel</li>
              <li className="flex items-center gap-2.5"><span className="text-brass"><CheckIcon /></span>Change roles</li>
              <li className="flex items-center gap-2.5"><span className="text-brass"><CheckIcon /></span>Read the audit log</li>
            </ul>
          </article>
        </div>
      </main>
    </div>
  )
}
