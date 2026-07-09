import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { villasApi, amenitiesApi, bookingsApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { Maximize2, Users, CheckCircle2 } from "lucide-react";

export default function VillaDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [villa, setVilla] = useState(null);
  const [amenities, setAmenities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ checkIn: "", checkOut: "", guests: 1 });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([villasApi.get(id), amenitiesApi.list()])
      .then(([v, allAmenities]) => {
        setVilla(v);
        setAmenities((allAmenities ?? []).filter((a) => a.villaId === Number(id)));
      })
      .catch(() => toast.error("Couldn't load this villa."))
      .finally(() => setLoading(false));
  }, [id]);

  const nights =
    form.checkIn && form.checkOut
      ? Math.max(0, Math.round((new Date(form.checkOut) - new Date(form.checkIn)) / 86400000))
      : 0;
  const total = villa ? nights * villa.rate : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/login", { state: { from: { pathname: `/villas/${id}` } } });
      return;
    }
    if (!form.checkIn || !form.checkOut || nights <= 0) {
      toast.error("Pick a valid check-in and check-out date.");
      return;
    }
    setSubmitting(true);
    try {
      await bookingsApi.create({
        villaId: Number(id),
        checkIn: form.checkIn,
        checkOut: form.checkOut,
        guests: Number(form.guests),
      });
      toast.success("Reservation issued — find it under My Stays.");
      navigate("/bookings");
    } catch (err) {
      toast.error(err?.response?.data?.message ?? "Couldn't complete the booking.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-5xl px-6 py-24 text-center text-char-900/50">Loading villa…</div>;
  }

  if (!villa) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-24 text-center">
        <p className="text-char-900/70">This villa couldn't be found.</p>
        <Link to="/villas" className="mt-4 inline-block text-brass-600 underline">Back to the ledger</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-16 grid gap-10 lg:grid-cols-5">
      <div className="lg:col-span-3">
        <div className="h-80 md:h-96 rounded-2xl overflow-hidden bg-ink-800">
          {villa.imageUrl && (
            <img src={villa.imageUrl} alt={villa.name} className="h-full w-full object-cover" />
          )}
        </div>

        <h1 className="mt-8 font-display text-4xl text-ink-900">{villa.name}</h1>
        <div className="mt-3 flex gap-6 text-sm font-mono text-char-900/60">
          <span className="inline-flex items-center gap-1"><Maximize2 size={14} /> {villa.sqft} sqft</span>
          <span className="inline-flex items-center gap-1"><Users size={14} /> up to {villa.occupancy} guests</span>
        </div>
        <p className="mt-6 text-char-900/80 leading-relaxed max-w-xl">{villa.details}</p>

        {amenities.length > 0 && (
          <div className="mt-10">
            <p className="text-xs uppercase tracking-widest text-brass-600 mb-3">Amenities</p>
            <ul className="grid grid-cols-2 gap-3">
              {amenities.map((a) => (
                <li key={a.id} className="flex items-start gap-2 text-sm text-char-900/80">
                  <CheckCircle2 size={16} className="text-brass-600 mt-0.5 shrink-0" />
                  <span>
                    <span className="font-medium">{a.name}</span>
                    {a.description && <span className="text-char-900/60"> — {a.description}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Booking card */}
      <div className="lg:col-span-2">
        <form
          onSubmit={handleSubmit}
          className="sticky top-24 rounded-2xl border border-parchment-300 bg-parchment-50 p-6 shadow-sm"
        >
          <p className="font-mono text-2xl text-ink-900">${villa.rate}<span className="text-sm text-char-900/50"> / night</span></p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <label className="text-xs text-char-900/60">
              Check-in
              <input
                type="date"
                required
                value={form.checkIn}
                onChange={(e) => setForm((f) => ({ ...f, checkIn: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-parchment-300 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brass-500"
              />
            </label>
            <label className="text-xs text-char-900/60">
              Check-out
              <input
                type="date"
                required
                value={form.checkOut}
                onChange={(e) => setForm((f) => ({ ...f, checkOut: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-parchment-300 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brass-500"
              />
            </label>
          </div>

          <label className="mt-3 block text-xs text-char-900/60">
            Guests
            <input
              type="number"
              min={1}
              max={villa.occupancy}
              value={form.guests}
              onChange={(e) => setForm((f) => ({ ...f, guests: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-parchment-300 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brass-500"
            />
          </label>

          {nights > 0 && (
            <p className="mt-4 text-sm text-char-900/70 font-mono">
              {nights} night{nights > 1 ? "s" : ""} × ${villa.rate} = <span className="text-ink-900">${total.toFixed(2)}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full rounded-full bg-ink-900 py-3 text-parchment-50 font-medium hover:bg-ink-800 transition-colors disabled:opacity-50"
          >
            {submitting ? "Issuing reservation…" : user ? "Reserve this villa" : "Sign in to reserve"}
          </button>
        </form>
      </div>
    </div>
  );
}
