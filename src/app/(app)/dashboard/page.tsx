import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard" };

// TEMPORARY placeholder for Task 1.1: lets us see the tokens on screen.
// It is replaced by the real app shell and dashboard in later tasks.
const swatches = [
  { name: "background", className: "bg-background" },
  { name: "surface", className: "bg-surface" },
  { name: "elevated", className: "bg-elevated" },
  { name: "subtle", className: "bg-subtle" },
  { name: "accent", className: "bg-accent" },
  { name: "success", className: "bg-success" },
  { name: "warning", className: "bg-warning" },
  { name: "danger", className: "bg-danger" },
];

export default function DashboardPlaceholderPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
      <p className="mt-2 text-foreground-secondary">
        Design tokens preview. The real dashboard arrives in Phase 3.
      </p>
      <p className="mt-1 text-sm text-foreground-muted">
        Muted text, used only on background and surface.
      </p>

      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {swatches.map((swatch) => (
          <li
            key={swatch.name}
            className="rounded-lg border p-3 text-sm text-foreground-secondary"
          >
            <div className={`h-10 rounded-md border ${swatch.className}`} />
            <span className="mt-2 block">{swatch.name}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
