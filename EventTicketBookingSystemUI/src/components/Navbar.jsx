
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Ticket,
  Menu,
  X,
  UserRound,
  LogOut,
  LayoutDashboard,
  CalendarDays,
  ShieldCheck,
} from "lucide-react";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const name = localStorage.getItem("name");

  const isUser = token && role === "USER";
  const isAdmin = token && role === "ADMIN";

  const dashboardPath = isAdmin
    ? "/admin/dashboard"
    : "/user/dashboard";

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("email");
    localStorage.removeItem("name");

    setMenuOpen(false);
    navigate("/");
    window.location.reload();
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 transition-colors duration-200 ${
      isActive
        ? "text-purple-400"
        : "text-gray-300 hover:text-white"
    }`;

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#080b14]/95 backdrop-blur-xl">
      <nav className="page-container flex h-[76px] items-center justify-between">

        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2 shrink-0"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 shadow-lg shadow-purple-500/20">
            <Ticket size={22} />
          </div>

          <span className="font-['Outfit'] text-2xl font-bold tracking-tight text-white">
            Event<span className="text-purple-400">ra</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-7 md:flex">

          <NavLink to="/" className={linkClass}>
            Explore Events
          </NavLink>

          {isUser && (
            <>
              <NavLink
                to="/user/dashboard"
                className={linkClass}
              >
                <LayoutDashboard size={17} />
                Dashboard
              </NavLink>

              <NavLink
                to="/my-bookings"
                className={linkClass}
              >
                <CalendarDays size={17} />
                My Bookings
              </NavLink>
            </>
          )}

          {isAdmin && (
            <NavLink
              to="/admin/dashboard"
              className={linkClass}
            >
              <ShieldCheck size={17} />
              Admin Dashboard
            </NavLink>
          )}
        </div>

        {/* Desktop account actions */}
        <div className="hidden items-center gap-3 md:flex">

          {!token ? (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-medium text-gray-300 hover:text-white transition"
              >
                User Login
              </Link>

              <Link
                to="/admin/login"
                className="rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-gray-300 hover:bg-white/10 hover:text-white transition"
              >
                Admin Login
              </Link>

              <Link
                to="/register"
                className="rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold shadow-lg shadow-purple-600/20 transition hover:scale-105"
              >
                Get Started
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-2 text-sm text-gray-300">
                <UserRound size={17} className="text-purple-400" />
                <span className="max-w-32 truncate">
                  {name || (isAdmin ? "Admin" : "Welcome")}
                </span>
              </span>

              <button
                onClick={logout}
                className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-gray-300 hover:bg-red-500/10 hover:border-red-400/30 hover:text-red-400 transition"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          className="rounded-lg p-2 text-white hover:bg-white/10 md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </nav>

      {/* Mobile navigation */}
      {menuOpen && (
        <div className="border-t border-white/10 bg-[#0d1020] p-5 md:hidden">
          <div className="flex flex-col gap-5">

            <NavLink
              to="/"
              onClick={closeMenu}
              className={linkClass}
            >
              <Ticket size={18} />
              Explore Events
            </NavLink>

            {isUser && (
              <>
                <NavLink
                  to="/user/dashboard"
                  onClick={closeMenu}
                  className={linkClass}
                >
                  <LayoutDashboard size={18} />
                  User Dashboard
                </NavLink>

                <NavLink
                  to="/my-bookings"
                  onClick={closeMenu}
                  className={linkClass}
                >
                  <CalendarDays size={18} />
                  My Bookings
                </NavLink>
              </>
            )}

            {isAdmin && (
              <NavLink
                to="/admin/dashboard"
                onClick={closeMenu}
                className={linkClass}
              >
                <ShieldCheck size={18} />
                Admin Dashboard
              </NavLink>
            )}

            {!token ? (
              <>
                <div className="border-t border-white/10 pt-4" />

                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="text-gray-300 hover:text-purple-400 transition"
                >
                  User Login
                </Link>

                <Link
                  to="/admin/login"
                  onClick={closeMenu}
                  className="text-gray-300 hover:text-purple-400 transition"
                >
                  Admin Login
                </Link>

                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-3 text-center font-semibold"
                >
                  Create Account
                </Link>
              </>
            ) : (
              <>
                <div className="border-t border-white/10 pt-4">
                  <p className="text-sm text-gray-400 mb-3">
                    Logged in as{" "}
                    <span className="text-purple-300 font-semibold">
                      {name || role}
                    </span>
                  </p>

                  <button
                    onClick={logout}
                    className="flex items-center gap-2 text-red-400 hover:text-red-300 transition"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
