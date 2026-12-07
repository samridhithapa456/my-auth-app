import Link from "next/link"
import { headers } from "next/headers"
import type { ReactNode } from "react"
import AppShell from "../components/app-shell"

export const metadata = { title: "API documentation" }

function Code({ children }: { children: string }) {
  return (
    <pre className="mt-3 overflow-x-auto rounded-xl bg-panel p-4 font-mono text-sm leading-relaxed text-panel-ink">
      {children}
    </pre>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl font-bold tracking-tight">{title}</h2>
      {children}
    </section>
  )
}

const endpoints = [
  ["GET", "/api/notes", "List your notes, newest first"],
  ["POST", "/api/notes", "Create a note"],
  ["GET", "/api/notes/:id", "Read one note"],
  ["PATCH", "/api/notes/:id", "Change the title, details or done status"],
  ["DELETE", "/api/notes/:id", "Delete a note"],
]

const errors = [
  ["400", "The request body is missing or invalid. The message says what to fix."],
  ["401", "No valid sign-in or API key was sent."],
  ["404", "The note does not exist, or it belongs to someone else."],
  ["429", "Too many requests. Wait for the number of seconds in the Retry-After header."],
]

export default async function DocsPage() {
  const h = await headers()
  const host = h.get("host") ?? "localhost:3000"
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")
  const base = `${proto}://${host}`

  return (
    <AppShell
      actions={
        <Link href="/dashboard" className="btn btn-outline btn-sm">
          Dashboard
        </Link>
      }
    >
      <h1 className="font-display text-4xl font-extrabold tracking-tight">API documentation</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        A small REST API for your notes. It returns JSON and uses standard HTTP status codes.
      </p>

      <Section title="Authentication">
        <p className="mt-3 max-w-2xl text-muted">
          Create a personal key in the <strong>API keys</strong> panel on your dashboard, then send
          it in the <code className="font-mono">Authorization</code> header. Keys start with{" "}
          <code className="font-mono">sk_live_</code>. Treat a key like a password and revoke it if
          it leaks.
        </p>
        <Code>{`Authorization: Bearer sk_live_your_key_here`}</Code>
        <p className="mt-3 max-w-2xl text-muted">
          Every request is limited to 60 per minute for each user. A key can only read and change
          the notes of the person who created it.
        </p>
      </Section>

      <Section title="Endpoints">
        <div className="panel mt-4 overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Method</th>
                <th scope="col" className="px-4 py-3 font-semibold">Path</th>
                <th scope="col" className="px-4 py-3 font-semibold">What it does</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {endpoints.map(([method, path, text]) => (
                <tr key={method + path}>
                  <td className="px-4 py-3 font-mono font-semibold">{method}</td>
                  <td className="px-4 py-3 font-mono">{path}</td>
                  <td className="px-4 py-3 text-muted">{text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Examples">
        <h3 className="mt-5 font-semibold">List your notes</h3>
        <Code>{`curl ${base}/api/notes \\
  -H "Authorization: Bearer YOUR_KEY"`}</Code>

        <h3 className="mt-6 font-semibold">Create a note</h3>
        <Code>{`curl -X POST ${base}/api/notes \\
  -H "Authorization: Bearer YOUR_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"title": "Buy milk", "body": "Two litres"}'`}</Code>

        <h3 className="mt-6 font-semibold">Mark a note as done</h3>
        <Code>{`curl -X PATCH ${base}/api/notes/NOTE_ID \\
  -H "Authorization: Bearer YOUR_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"done": true}'`}</Code>

        <h3 className="mt-6 font-semibold">On Windows PowerShell</h3>
        <Code>{`Invoke-RestMethod -Uri "${base}/api/notes" \`
  -Headers @{ Authorization = "Bearer YOUR_KEY" }`}</Code>
      </Section>

      <Section title="Errors">
        <div className="panel mt-4 overflow-x-auto">
          <table className="w-full min-w-[30rem] text-left text-sm">
            <tbody className="divide-y divide-line">
              {errors.map(([code, text]) => (
                <tr key={code}>
                  <td className="px-4 py-3 font-mono font-semibold">{code}</td>
                  <td className="px-4 py-3 text-muted">{text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-muted">
          Errors look like <code className="font-mono">{`{ "error": "Title is required" }`}</code>.
        </p>
      </Section>
    </AppShell>
  )
}
