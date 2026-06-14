/* ─────────────────────────────────────────────────────────────────────────
   Token preview page — temporary scaffolding for Step 1/2.
   This will be replaced by the real homepage once sections are ported in,
   but it's useful right now to sanity-check colors, fonts, and the shared
   utility classes (.card-base, .card-dark, .btn-primary, .btn-ghost, etc.)
   ───────────────────────────────────────────────────────────────────────── */

const swatches = [
  { name: "primary", className: "bg-primary" },
  { name: "primary-dark", className: "bg-primary-dark" },
  { name: "primary-light", className: "bg-primary-light" },
  { name: "background", className: "bg-background border border-border" },
  { name: "card", className: "bg-card border border-border" },
  { name: "muted", className: "bg-muted" },
  { name: "ink", className: "bg-ink" },
  { name: "ink-card", className: "bg-ink-card" },
  { name: "success", className: "bg-success" },
  { name: "warning", className: "bg-warning" },
  { name: "info", className: "bg-info" },
  { name: "destructive", className: "bg-destructive" },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-[900px] px-6 py-16">
      <span className="section-heading-eyebrow">Design tokens</span>
      <h1 className="section-heading-display">
        New Project UI starter <span className="text-primary">preview.</span>
      </h1>
      <p className="mt-4 max-w-[560px] font-sans text-[15px] leading-[1.8] text-muted-foreground">
        This page exists to sanity-check the color palette, type roles, and
        shared utility classes before any components are ported in. Replace
        it with the real homepage once sections are added.
      </p>

      {/* Color swatches */}
      <section className="mt-12">
        <h2 className="font-heading text-lg font-semibold">Colors</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {swatches.map((s) => (
            <div key={s.name} className="flex flex-col gap-2">
              <div className={`h-16 w-full rounded-md ${s.className}`} />
              <span className="font-mono text-[11px] uppercase tracking-wider text-subtle">
                {s.name}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Typography */}
      <section className="mt-12">
        <h2 className="font-heading text-lg font-semibold">Typography</h2>
        <div className="mt-4 flex flex-col gap-3">
          <p className="font-display text-3xl font-bold">Display / heading face</p>
          <p className="font-sans text-base">
            Body face — used for paragraphs and UI copy.
          </p>
          <p className="font-mono text-xs uppercase tracking-[3px] text-primary">
            Mono / eyebrow face
          </p>
        </div>
      </section>

      {/* Cards */}
      <section className="mt-12 grid gap-6 sm:grid-cols-2">
        <div className="card-base p-6">
          <h3 className="font-heading text-lg font-semibold">card-base</h3>
          <p className="mt-2 font-sans text-sm text-muted-foreground">
            Default elevated card for light sections.
          </p>
        </div>
        <div className="card-dark p-6 text-white">
          <h3 className="font-heading text-lg font-semibold">card-dark</h3>
          <p className="mt-2 font-sans text-sm text-white/60">
            Card variant for inverted &ldquo;ink&rdquo; sections.
          </p>
        </div>
      </section>

      {/* Buttons */}
      <section className="mt-12 flex flex-wrap gap-3">
        <button className="btn-primary">Primary action</button>
        <button className="btn-ghost">Secondary action</button>
      </section>
    </main>
  );
}
