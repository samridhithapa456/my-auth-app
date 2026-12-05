import Link from "next/link"
import { auth, signOut } from "@/auth"
import { clearMfaCookie } from "@/lib/mfa"

export default async function Dashboard() {
  const session = await auth()

  return (
    <main className="p-8">
      <h1 className="text-2xl font-semibold">Welcome, {session?.user?.name}</h1>
      <p className="text-gray-600">{session?.user?.email}</p>
      <p className="mt-2">
        Role:{" "}
        <span className="rounded bg-gray-200 px-2 py-1 text-sm font-medium">
          {session?.user?.role}
        </span>
      </p>

      {session?.user?.role === "ADMIN" && (
        <Link href="/admin" className="mt-4 inline-block underline">
          Open admin panel
        </Link>
      )}

      <form
        action={async () => {
          "use server"
          await clearMfaCookie()
          await signOut({ redirectTo: "/login" })
        }}
      >
        <button className="mt-4 rounded-lg border px-4 py-2">Sign out</button>
      </form>
    </main>
  )
}