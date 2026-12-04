import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { changeUserRole } from "./actions"

export default async function AdminPage() {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")

  const me = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  })
  if (me?.role !== "ADMIN") redirect("/dashboard")

  const [users, logs] = await Promise.all([
    prisma.user.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
  ])

  return (
    <main className="p-8">
      <h1 className="text-2xl font-semibold">Admin panel</h1>
      <p className="mb-6 text-gray-600">{users.length} registered users</p>

      <table className="w-full max-w-3xl border text-left text-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-3">Name</th>
            <th className="p-3">Email</th>
            <th className="p-3">Role</th>
            <th className="p-3">Joined</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-t">
              <td className="p-3">{u.name}</td>
              <td className="p-3">{u.email}</td>
              <td className="p-3">
                {u.id === session.user.id ? (
                  <span className="text-gray-500">{u.role} (you)</span>
                ) : (
                  <form action={changeUserRole} className="flex gap-2">
                    <input type="hidden" name="userId" value={u.id} />
                    <select
                      name="role"
                      defaultValue={u.role}
                      className="rounded border p-1"
                    >
                      <option value="USER">USER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                    <button className="rounded border px-3 py-1 hover:bg-gray-100">
                      Save
                    </button>
                  </form>
                )}
              </td>
              <td className="p-3">{u.createdAt.toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 className="mt-10 mb-3 text-xl font-semibold">Audit log</h2>
      {logs.length === 0 ? (
        <p className="text-gray-600">No role changes yet.</p>
      ) : (
        <table className="w-full max-w-3xl border text-left text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3">When</th>
              <th className="p-3">Admin</th>
              <th className="p-3">User</th>
              <th className="p-3">Change</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} className="border-t">
                <td className="p-3">{l.createdAt.toLocaleString()}</td>
                <td className="p-3">{l.actorEmail}</td>
                <td className="p-3">{l.targetEmail}</td>
                <td className="p-3">
                  {l.fromRole} → {l.toRole}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  )
}