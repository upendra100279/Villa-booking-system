import { NavLink, Outlet } from "react-router-dom";

const tabClass = ({ isActive }) =>
  `px-4 py-2 text-sm rounded-full transition-colors ${
    isActive ? "bg-ink-900 text-parchment-50" : "text-char-900/60 hover:bg-parchment-200"
  }`;

export default function AdminDashboard() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <p className="text-xs uppercase tracking-widest text-brass-600">Back office</p>
      <h1 className="font-display text-4xl text-ink-900 mt-1">Admin</h1>

      <nav className="mt-8 flex gap-2 border-b border-parchment-300 pb-4">
        <NavLink to="/admin/villas" className={tabClass}>Villas</NavLink>
        <NavLink to="/admin/amenities" className={tabClass}>Amenities</NavLink>
        <NavLink to="/admin/bookings" className={tabClass}>Reservations</NavLink>
      </nav>

      <div className="mt-8">
        <Outlet />
      </div>
    </div>
  );
}
