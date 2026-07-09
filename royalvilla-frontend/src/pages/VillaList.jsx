import { useEffect, useMemo, useState } from "react";
import { villasApi } from "../api/client";
import VillaCard from "../components/VillaCard";
import { Search } from "lucide-react";

export default function VillaList() {
  const [villas, setVillas] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    villasApi
      .list()
      .then((data) => setVillas(data ?? []))
      .catch(() => setError("Couldn't reach the villa ledger. Is the API running?"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    if (!query.trim()) return villas;
    const q = query.toLowerCase();
    return villas.filter(
      (v) => v.name?.toLowerCase().includes(q) || v.details?.toLowerCase().includes(q)
    );
  }, [villas, query]);

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
        <div>
          <p className="text-xs uppercase tracking-widest text-brass-600">The Ledger</p>
          <h1 className="font-display text-4xl text-ink-900 mt-1">All villas</h1>
        </div>
        <div className="relative w-full md:w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-char-900/40" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or feature…"
            className="w-full rounded-full border border-parchment-300 bg-parchment-50 pl-9 pr-4 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brass-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-80 rounded-2xl bg-parchment-200 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <p className="text-clay-600">{error}</p>
      ) : filtered.length === 0 ? (
        <p className="text-char-900/60">No villas match "{query}".</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {filtered.map((v) => (
            <VillaCard key={v.id} villa={v} />
          ))}
        </div>
      )}
    </div>
  );
}
