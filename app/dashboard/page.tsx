import { auth, signOut } from "@/auth"

export default async function Dashboard() {
  const session = await auth()

  return (
    <main className="p-8">
      <h1 className="text-2xl font-semibold">
        Welcome, {session?.user?.name}
      </h1>
      <p className="text-gray-600">{session?.user?.email}</p>

      <form
        action={async () => {
          "use server"
          await signOut({ redirectTo: "/login" })
        }}
      >
        <button className="mt-4 rounded-lg border px-4 py-2">Sign out</button>
      </form>
    </main>
  )
}