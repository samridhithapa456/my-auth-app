import { signIn } from "@/auth"
import Brand from "../components/brand"
import { CheckIcon, GithubIcon, GoogleIcon } from "../components/icons"
import PasskeySignIn from "./passkey-sign-in"

export default function LoginPage() {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* Left: why this sign-in is safe */}
      <aside className="dot-grid relative hidden flex-col justify-between overflow-hidden bg-panel p-12 text-panel-ink lg:flex">
        <Brand onDark />

        <svg
          aria-hidden="true"
          viewBox="0 0 200 280"
          className="pointer-events-none absolute -bottom-16 -right-10 h-[26rem] w-auto text-white/[0.06]"
          fill="currentColor"
        >
          <path d="M100 0C45 0 0 45 0 100c0 38 21 71 52 89L30 280h140l-22-91c31-18 52-51 52-89C200 45 155 0 100 0Zm0 70a30 30 0 1 1 0 60 30 30 0 0 1 0-60Z" />
        </svg>

        <div className="relative max-w-md">
          <h2 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight">
            No passwords to remember or leak.
          </h2>
          <p className="mt-5 text-lg leading-8 text-panel-ink/75">
            Continue with Google or GitHub, or use a passkey on your own device.
          </p>
          <ul className="mt-9 space-y-4 text-[15px]">
            <li className="flex items-start gap-3">
              <span className="mt-0.5 text-brass"><CheckIcon /></span>
              Passkeys use your fingerprint, face or device PIN
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 text-brass"><CheckIcon /></span>
              Admins confirm with an authenticator app
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 text-brass"><CheckIcon /></span>
              Every role change is logged
            </li>
          </ul>
        </div>

        <p className="relative text-sm text-panel-ink/60">
          This app never sees or stores your password.
        </p>
      </aside>

      {/* Right: the form */}
      <section className="flex items-center justify-center px-6 py-14">
        <div className="w-full max-w-sm">
          <div className="mb-12 lg:hidden">
            <Brand />
          </div>

          <h1 className="font-display text-4xl font-extrabold tracking-tight">Sign in</h1>
          <p className="mt-2 text-muted">Choose how you want to continue.</p>

          <div className="mt-8 space-y-3">
            <form
              action={async () => {
                "use server"
                await signIn("google", { redirectTo: "/dashboard" })
              }}
            >
              <button className="btn btn-outline w-full">
                <GoogleIcon />
                Continue with Google
              </button>
            </form>

            <form
              action={async () => {
                "use server"
                await signIn("github", { redirectTo: "/dashboard" })
              }}
            >
              <button className="btn btn-dark w-full">
                <GithubIcon />
                Continue with GitHub
              </button>
            </form>
          </div>

          <div className="my-6 flex items-center gap-4 text-sm text-muted">
            <span className="h-px flex-1 bg-line" />
            or
            <span className="h-px flex-1 bg-line" />
          </div>

          <PasskeySignIn />
        </div>
      </section>
    </main>
  )
}
