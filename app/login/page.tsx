import { signIn } from "@/auth"
import PasskeySignIn from "./passkey-sign-in"

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-sm space-y-4 rounded-xl border bg-white p-8 shadow-sm">
        <h1 className="text-center text-2xl font-semibold">Sign in</h1>

        <form
          action={async () => {
            "use server"
            await signIn("google", { redirectTo: "/dashboard" })
          }}
        >
          <button className="w-full rounded-lg border p-3 hover:bg-gray-100">
            Continue with Google
          </button>
        </form>

        <form
          action={async () => {
            "use server"
            await signIn("github", { redirectTo: "/dashboard" })
          }}
        >
          <button className="w-full rounded-lg bg-black p-3 text-white hover:bg-gray-800">
            Continue with GitHub
          </button>
        </form>

        <div className="text-center text-sm text-gray-500">or</div>

        <PasskeySignIn />
      </div>
    </main>
  )
}