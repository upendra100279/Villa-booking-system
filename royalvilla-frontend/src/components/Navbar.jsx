import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Menu, X, Crown } from "lucide-react";
import { useState } from "react";

const linkClass = ({ isActive }) =>
  `text-sm tracking-wide transition-colors ${
    isActive ? "text-brass-400" : "text-parchment-200 hover:text-brass-400"
  }`;

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 bg-ink-900/95 backdrop-blur border-b border-ink-700">
      <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-parchment-50">
          <Crown size={22} className="text-brass-400" strokeWidth={1.5} />
          <span className="font-display text-xl tracking-wide">Royal Villa</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <NavLink to="/villas" className={linkClass}>Villas</NavLink>
          {user && <NavLink to="/bookings" className={linkClass}>My Stays</NavLink>}
          {isAdmin && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
          {!user ? (
            <>
              <NavLink to="/login" className={linkClass}>Sign in</NavLink>
              <Link
                to="/register"
                className="rounded-full bg-brass-500 px-4 py-2 text-sm font-medium text-ink-950 hover:bg-brass-400 transition-colors"
              >
                Join
              </Link>
            </>
          ) : (
            <button
              onClick={handleLogout}
              className="rounded-full border border-brass-500/60 px-4 py-2 text-sm text-brass-400 hover:bg-brass-500 hover:text-ink-950 transition-colors"
            >
              Sign out
            </button>
          )}
        </nav>

        <button className="md:hidden text-parchment-100" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-ink-700 px-6 py-4 flex flex-col gap-4 bg-ink-900">
          <NavLink to="/villas" className={linkClass} onClick={() => setOpen(false)}>Villas</NavLink>
          {user && <NavLink to="/bookings" className={linkClass} onClick={() => setOpen(false)}>My Stays</NavLink>}
          {isAdmin && <NavLink to="/admin" className={linkClass} onClick={() => setOpen(false)}>Admin</NavLink>}
          {!user ? (
            <>
              <NavLink to="/login" className={linkClass} onClick={() => setOpen(false)}>Sign in</NavLink>
              <NavLink to="/register" className={linkClass} onClick={() => setOpen(false)}>Join</NavLink>
            </>
          ) : (
            <button onClick={handleLogout} className="text-left text-sm text-brass-400">Sign out</button>
          )}
        </div>
      )}
    </header>
  );
}
