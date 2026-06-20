import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Bell, ChevronDown, LogOut, Search, Settings, X } from "lucide-react";
import { Logo } from "./Logo";
import { useApp } from "../context/AppContext";
import { useScrollY } from "../hooks/useScrollY";
import { cn } from "../lib/format";

const NAV = [
  { to: "/browse", label: "Home" },
  { to: "/browse/series", label: "TV Shows" },
  { to: "/browse/movies", label: "Movies" },
  { to: "/browse/new", label: "New & Popular" },
  { to: "/my-list", label: "My List" },
];

export function Navbar() {
  const scrolled = useScrollY(40);
  const { profile, logout, exitProfile } = useApp();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    navigate(`/search?q=${encodeURIComponent(q.trim())}`);
    setSearchOpen(false);
    setMenuOpen(false);
  };

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-40 transition-all duration-300",
        scrolled || menuOpen
          ? "bg-bg/90 backdrop-blur-xl border-b border-white/5"
          : "bg-gradient-to-b from-black/80 via-black/40 to-transparent"
      )}
    >
      <div className="mx-auto max-w-[1920px] px-4 md:px-8 h-16 md:h-[68px] flex items-center gap-6">
        <Link to="/browse" className="shrink-0" aria-label="StreamFlix home">
          <Logo size="md" />
        </Link>

        <nav className="hidden lg:flex items-center gap-6 ml-2 text-sm">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === "/browse"}
              className={({ isActive }) =>
                cn(
                  "transition-colors hover:text-ink",
                  isActive ? "text-ink font-semibold" : "text-ink-dim"
                )
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex-1" />

        <div className="flex items-center gap-1 md:gap-2">
          <form
            onSubmit={submitSearch}
            className={cn(
              "flex items-center transition-all duration-300 overflow-hidden",
              searchOpen
                ? "w-44 md:w-64 bg-black/80 border border-white/30 rounded-md"
                : "w-9"
            )}
          >
            <button
              type="button"
              aria-label="Search"
              onClick={() => setSearchOpen((v) => !v)}
              className="p-2 text-ink hover:text-brand-400 transition-colors"
            >
              <Search size={20} />
            </button>
            {searchOpen && (
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onBlur={() => !q && setSearchOpen(false)}
                placeholder="Titles, genres, people…"
                className="flex-1 bg-transparent text-sm py-2 pr-3 placeholder:text-ink-muted outline-none"
              />
            )}
          </form>

          <button
            type="button"
            className="hidden md:inline-flex p-2 text-ink hover:text-brand-400 transition-colors relative"
            aria-label="Notifications"
          >
            <Bell size={20} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-500 rounded-full" />
          </button>

          {/* Profile menu */}
          {profile && (
            <div className="relative">
              <button
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2 p-1 rounded-md hover:bg-white/5"
                aria-haspopup="menu"
                aria-expanded={profileOpen}
              >
                <span
                  className={cn(
                    "w-8 h-8 rounded-md bg-gradient-to-br flex items-center justify-center text-lg shadow-card",
                    profile.color
                  )}
                  aria-hidden
                >
                  {profile.avatar}
                </span>
                <ChevronDown
                  size={14}
                  className={cn(
                    "text-ink-dim transition-transform hidden md:block",
                    profileOpen && "rotate-180"
                  )}
                />
              </button>
              {profileOpen && (
                <>
                  <button
                    className="fixed inset-0 z-30 cursor-default"
                    aria-hidden
                    onClick={() => setProfileOpen(false)}
                  />
                  <div className="absolute right-0 top-full mt-2 w-60 z-40 glass rounded-lg shadow-card overflow-hidden animate-scale-in origin-top-right">
                    <div className="px-3 py-3 border-b border-white/5">
                      <div className="text-xs text-ink-dim">Signed in as</div>
                      <div className="text-sm font-semibold truncate">
                        {profile.name}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        exitProfile();
                        setProfileOpen(false);
                        navigate("/profiles");
                      }}
                      className="w-full text-left px-3 py-2.5 text-sm hover:bg-white/5 flex items-center gap-2"
                    >
                      Switch profile
                    </button>
                    <Link
                      to="/account"
                      onClick={() => setProfileOpen(false)}
                      className="px-3 py-2.5 text-sm hover:bg-white/5 flex items-center gap-2"
                    >
                      <Settings size={15} /> Account
                    </Link>
                    <button
                      onClick={() => {
                        logout();
                        setProfileOpen(false);
                        navigate("/");
                      }}
                      className="w-full text-left px-3 py-2.5 text-sm hover:bg-white/5 flex items-center gap-2 border-t border-white/5"
                    >
                      <LogOut size={15} /> Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Mobile menu toggle */}
          <button
            className="lg:hidden p-2 text-ink"
            aria-label="Open menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X size={22} /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={cn(
          "lg:hidden overflow-hidden transition-[max-height] duration-300 bg-bg/95 backdrop-blur-xl",
          menuOpen ? "max-h-96 border-t border-white/5" : "max-h-0"
        )}
      >
        <nav className="px-4 py-3 flex flex-col">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === "/browse"}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                cn(
                  "py-3 text-base border-b border-white/5 last:border-0",
                  isActive ? "text-ink font-semibold" : "text-ink-dim"
                )
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}

function MenuIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
