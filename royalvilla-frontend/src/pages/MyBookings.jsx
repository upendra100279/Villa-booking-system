import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { bookingsApi } from "../api/client";
import StayTicket from "../components/StayTicket";
import { Link } from "react-router-dom";

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    bookingsApi
      .mine()
      .then((data) => setBookings(data ?? []))
      .catch(() => toast.error("Couldn't load your reservations."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCancel = async (id) => {
    try {
      await bookingsApi.cancel(id);
      toast.success("Reservation cancelled.");
      load();
    } catch {
      toast.error("Couldn't cancel that reservation.");
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <p className="text-xs uppercase tracking-widest text-brass-600">Your ledger</p>
      <h1 className="font-display text-4xl text-ink-900 mt-1">My stays</h1>

      {loading ? (
        <div className="mt-10 space-y-4">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-parchment-200 animate-pulse" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="mt-10 text-char-900/60">
          <p>No reservations yet — your first stay is waiting to be booked.</p>
          <Link to="/villas" className="mt-3 inline-block text-brass-600 underline">
            Browse villas
          </Link>
        </div>
      ) : (
        <div className="mt-10 space-y-5">
          {bookings.map((b) => (
            <StayTicket key={b.id} booking={b} onCancel={handleCancel} />
          ))}
        </div>
      )}
    </div>
  );
}
