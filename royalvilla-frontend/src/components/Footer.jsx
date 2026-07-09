export default function Footer() {
  return (
    <footer className="bg-ink-950 text-parchment-300 mt-24">
      <div className="mx-auto max-w-7xl px-6 py-12 grid gap-8 md:grid-cols-3">
        <div>
          <p className="font-display text-lg text-parchment-50">Royal Villa</p>
          <p className="mt-2 text-sm text-parchment-300/70 max-w-xs">
            A small, curated ledger of villas — each one inspected, each stay
            recorded like a keepsake.
          </p>
        </div>
        <div className="text-sm">
          <p className="uppercase tracking-widest text-xs text-brass-500 mb-3">Stay</p>
          <p>Browse villas</p>
          <p>My reservations</p>
        </div>
        <div className="text-sm">
          <p className="uppercase tracking-widest text-xs text-brass-500 mb-3">Ledger</p>
          <p className="font-mono text-xs text-parchment-300/60">
            © {new Date().getFullYear()} Royal Villa Estates
          </p>
        </div>
      </div>
    </footer>
  );
}
