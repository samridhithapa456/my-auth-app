export default function RoleBadge({ role }: { role?: string }) {
  const isAdmin = role === "ADMIN"
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        isAdmin ? "bg-brass-soft text-ink" : "bg-sunken text-muted"
      }`}
    >
      {role}
    </span>
  )
}
