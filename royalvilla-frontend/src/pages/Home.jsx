import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { villasApi } from "../api/client";
import VillaCard from "../components/VillaCard";
import { ArrowRight } from "lucide-react";

export default function Home() {
  const [villas, setVillas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    villasApi
      .list()
      .then((data) => setVillas(data ?? []))
      .catch(() => setVillas([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink-900 text-parchment-50">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,_var(--color-brass-500),_transparent_55%)]" />
        <div className="relative mx-auto max-w-7xl px-6 py-28 md:py-36">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-brass-400">
            Est. a small ledger of five estates
          </p>
          <h1 className="mt-6 font-display text-5xl md:text-7xl leading-[1.05] max-w-3xl">
            Every stay,
            <br />
            <span className="italic text-brass-400">recorded like a keepsake.</span>
          </h1>
          <p className="mt-6 max-w-lg text-parchment-200/80 text-lg">
            Royal Villa keeps a deliberately short list — each property
            inspected, each reservation issued like a ticket you'll want to keep.
          </p>
          <Link
            to="/villas"
            className="mt-10 inline-flex items-center gap-2 rounded-full bg-brass-500 px-6 py-3 text-ink-950 font-medium hover:bg-brass-400 transition-colors"
          >
            View the ledger <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Featured villas */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs uppercase tracking-widest text-brass-600">The Estates</p>
            <h2 className="font-display text-3xl text-ink-900 mt-1">Currently on the ledger</h2>
          </div>
          <Link to="/villas" className="text-sm text-ink-900 underline underline-offset-4 hover:text-brass-600">
            See all
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-80 rounded-2xl bg-parchment-200 animate-pulse" />
            ))}
          </div>
        ) : villas.length === 0 ? (
          <p className="text-char-900/60">
            No villas are listed yet. Check back shortly, or make sure the API is running.
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {villas.slice(0, 3).map((v) => (
              <VillaCard key={v.id} villa={v} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
