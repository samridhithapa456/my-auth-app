import Link from "next/link"
import { requireAdmin } from "@/lib/admin-guard"
import { prisma } from "@/lib/prisma"
import AppShell from "../components/app-shell"
import RoleBadge from "../components/role-badge"
import { changeUserRole } from "./actions"

export default async function AdminPage() {
  const me = await requireAdmin()

  const [users, logs] = await Promise.all([
    prisma.user.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
  ])

  return (
    <AppShell
      actions={
        <Link href="/dashboard" className="btn btn-outline btn-sm">
          Back to dashboard
        </Link>
      }
    >
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Admin panel</h1>
      <p className="mt-1 text-muted">{users.length} registered users</p>

      <section className="panel mt-8 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-sunken text-muted">
              <tr>
                <th className="p-4 font-semibold">Name</th>
                <th className="p-4 font-semibold">Email</th>
                <th className="p-4 font-semibold">Role</th>
                <th className="p-4 font-semibold">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="p-4 font-medium">{u.name}</td>
                  <td className="p-4 text-muted">{u.email}</td>
                  <td className="p-4">
                    {u.id === me.id ? (
                      <span className="inline-flex items-center gap-2 text-muted">
                        <RoleBadge role={u.role} /> (you)
                      </span>
                    ) : (
                      <form action={changeUserRole} className="flex items-center gap-2">
                        <input type="hidden" name="userId" value={u.id} />
                        <select
                          name="role"
                          defaultValue={u.role}
                          className="h-9 rounded-md border border-line bg-surface px-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/30"
                        >
                          <option value="USER">USER</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                        <button className="btn btn-outline btn-sm">Save</button>
                      </form>
                    )}
                  </td>
                  <td className="p-4 text-muted">{u.createdAt.toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <h2 className="mt-12 mb-4 font-display text-xl font-bold">Audit log</h2>
      {logs.length === 0 ? (
        <p className="panel p-6 text-muted">No role changes yet.</p>
      ) : (
        <section className="panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-sunken text-muted">
                <tr>
                  <th className="p-4 font-semibold">When</th>
                  <th className="p-4 font-semibold">Admin</th>
                  <th className="p-4 font-semibold">User</th>
                  <th className="p-4 font-semibold">Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="p-4 text-muted">{l.createdAt.toLocaleString()}</td>
                    <td className="p-4">{l.actorEmail}</td>
                    <td className="p-4">{l.targetEmail}</td>
                    <td className="p-4">
                      <span className="inline-flex items-center gap-2">
                        <RoleBadge role={l.fromRole} />
                        <span aria-hidden="true" className="text-muted">→</span>
                        <RoleBadge role={l.toRole} />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </AppShell>
  )
}
