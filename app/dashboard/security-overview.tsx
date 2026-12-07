import RoleBadge from "../components/role-badge"

export type LoginEventDTO = {
  id: string
  provider: string
  createdAt: string
}

const providerNames: Record<string, string> = {
  google: "Google",
  github: "GitHub",
  passkey: "Passkey",
}

function providerName(provider: string) {
  return providerNames[provider] ?? provider
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
})

export default function SecurityOverview({
  role,
  methods,
  passkeyCount,
  mfaEnabled,
  events,
}: {
  role?: string
  methods: string[]
  passkeyCount: number
  mfaEnabled: boolean
  events: LoginEventDTO[]
}) {
  const isAdmin = role === "ADMIN"

  return (
    <div className="mt-5 grid gap-8 md:grid-cols-2">
      <dl className="divide-y divide-line text-sm">
        <div className="flex items-center justify-between gap-4 py-3">
          <dt className="text-muted">Role</dt>
          <dd>
            <RoleBadge role={role} />
          </dd>
        </div>
        <div className="flex items-start justify-between gap-4 py-3">
          <dt className="text-muted">Sign-in methods</dt>
          <dd className="flex flex-wrap justify-end gap-1.5">
            {methods.length === 0 ? (
              <span className="text-muted">None found</span>
            ) : (
              methods.map((m) => (
                <span
                  key={m}
                  className="rounded-full bg-sunken px-2.5 py-0.5 text-xs font-semibold"
                >
                  {providerName(m)}
                </span>
              ))
            )}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-3">
          <dt className="text-muted">Passkeys</dt>
          <dd className="font-medium">{passkeyCount}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-3">
          <dt className="text-muted">Two-factor authentication</dt>
          <dd>
            {isAdmin ? (
              <span
                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  mfaEnabled ? "bg-ok-soft text-ok" : "bg-danger-soft text-danger"
                }`}
              >
                {mfaEnabled ? "On" : "Not set up"}
              </span>
            ) : (
              <span className="text-muted">Required for admins only</span>
            )}
          </dd>
        </div>
      </dl>

      <div>
        <h3 className="font-semibold">Recent sign-ins</h3>
        {events.length === 0 ? (
          <p className="mt-3 rounded-xl bg-sunken px-4 py-6 text-center text-sm text-muted">
            Sign-ins are recorded from now on. Your next one will show up here.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-line text-sm">
            {events.map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-4 py-2.5">
                <span className="font-medium">{providerName(e.provider)}</span>
                <span className="text-muted">{dateFormat.format(new Date(e.createdAt))} UTC</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-muted">
          If you see a sign-in you do not recognise, revoke your API keys and sign in again with a
          different method.
        </p>
      </div>
    </div>
  )
}
