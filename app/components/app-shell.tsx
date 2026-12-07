import type { ReactNode } from "react"
import Brand from "./brand"

export default function AppShell({
  children,
  actions,
  size = "wide",
}: {
  children: ReactNode
  actions?: ReactNode
  size?: "wide" | "narrow"
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-5 sm:px-8">
          <Brand />
          {actions}
        </div>
      </header>
      <main
        className={`mx-auto w-full flex-1 px-5 py-10 sm:px-8 sm:py-14 ${
          size === "narrow" ? "max-w-xl" : "max-w-5xl"
        }`}
      >
        {children}
      </main>
    </div>
  )
}
