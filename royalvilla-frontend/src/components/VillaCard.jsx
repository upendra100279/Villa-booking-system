import { Link } from "react-router-dom";
import { Maximize2, Users } from "lucide-react";

export default function VillaCard({ villa }) {
  return (
    <Link
      to={`/villas/${villa.id}`}
      className="group block overflow-hidden rounded-2xl border border-parchment-300 bg-parchment-50 shadow-sm hover:shadow-lg transition-shadow"
    >
      <div className="relative h-56 overflow-hidden bg-ink-800">
        {villa.imageUrl && (
          <img
            src={villa.imageUrl}
            alt={villa.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => (e.currentTarget.style.display = "none")}
          />
        )}
        <div className="absolute top-3 right-3 rounded-full bg-ink-950/80 px-3 py-1 font-mono text-xs text-brass-400">
          ${villa.rate}/night
        </div>
      </div>
      <div className="p-5">
        <h3 className="font-display text-xl text-ink-900">{villa.name}</h3>
        <p className="mt-1 text-sm text-char-900/70 line-clamp-2">{villa.details}</p>
        <div className="mt-4 flex items-center gap-4 text-xs text-char-900/60 font-mono">
          <span className="inline-flex items-center gap-1">
            <Maximize2 size={13} /> {villa.sqft} sqft
          </span>
          <span className="inline-flex items-center gap-1">
            <Users size={13} /> {villa.occupancy} guests
          </span>
        </div>
      </div>
    </Link>
  );
}
