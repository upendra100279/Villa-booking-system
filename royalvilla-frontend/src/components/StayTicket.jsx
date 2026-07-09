import { CalendarDays, Users } from "lucide-react";

function fmt(date) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function StayTicket({ booking, onCancel }) {
  const code = `RV-${String(booking.id).padStart(5, "0")}`;

  return (
    <div className="flex rounded-2xl overflow-hidden shadow-md border border-ink-800 bg-parchment-50 max-w-xl">
      {/* Stub */}
      <div className="bg-ink-900 text-parchment-100 px-5 py-6 flex flex-col justify-between items-center w-28 shrink-0">
        <span className="text-[10px] uppercase tracking-widest text-brass-400">Royal Villa</span>
        <span className="font-mono text-xs [writing-mode:vertical-rl] rotate-180 tracking-widest text-parchment-300">
          {code}
        </span>
        <span className="text-[10px] uppercase tracking-widest text-brass-400">
          {booking.status ?? "Confirmed"}
        </span>
      </div>

      <div className="ticket-divider" />

      {/* Body */}
      <div className="flex-1 p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-brass-600">Stay at</p>
            <h4 className="font-display text-lg text-ink-900">{booking.villaName}</h4>
          </div>
          {onCancel && (
            <button
              onClick={() => onCancel(booking.id)}
              className="text-xs text-clay-600 hover:text-clay-500 underline underline-offset-2"
            >
              Cancel
            </button>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2 text-char-900/80">
            <CalendarDays size={15} className="text-brass-600" />
            <span>{fmt(booking.checkIn)} → {fmt(booking.checkOut)}</span>
          </div>
          <div className="flex items-center gap-2 text-char-900/80">
            <Users size={15} className="text-brass-600" />
            <span>{booking.guests} guest{booking.guests > 1 ? "s" : ""}</span>
          </div>
        </div>

        {booking.totalPrice != null && (
          <p className="mt-3 font-mono text-sm text-ink-900">
            Total: ${booking.totalPrice.toFixed ? booking.totalPrice.toFixed(2) : booking.totalPrice}
          </p>
        )}
      </div>
    </div>
  );
}
