import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { bookingsApi } from "../../api/client";

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookingsApi
      .all()
      .then((d) => setBookings(d ?? []))
      .catch(() => toast.error("Couldn't load reservations."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2 className="font-display text-xl text-ink-900 mb-6">All reservations ({bookings.length})</h2>
      {loading ? (
        <p className="text-char-900/50">Loading…</p>
      ) : bookings.length === 0 ? (
        <p className="text-char-900/60">No reservations have been made yet.</p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-parchment-300">
          <table className="w-full text-sm">
            <thead className="bg-parchment-200 text-char-900/60 text-xs uppercase tracking-wide">
              <tr>
                <th className="text-left px-4 py-3">Code</th>
                <th className="text-left px-4 py-3">Villa</th>
                <th className="text-left px-4 py-3">Guest</th>
                <th className="text-left px-4 py-3">Check-in</th>
                <th className="text-left px-4 py-3">Check-out</th>
                <th className="text-left px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id} className="border-t border-parchment-300 bg-parchment-50">
                  <td className="px-4 py-3 font-mono text-xs">RV-{String(b.id).padStart(5, "0")}</td>
                  <td className="px-4 py-3 font-medium text-ink-900">{b.villaName}</td>
                  <td className="px-4 py-3">{b.userName ?? b.userEmail}</td>
                  <td className="px-4 py-3">{new Date(b.checkIn).toLocaleDateString()}</td>
                  <td className="px-4 py-3">{new Date(b.checkOut).toLocaleDateString()}</td>
                  <td className="px-4 py-3">{b.status ?? "Confirmed"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
