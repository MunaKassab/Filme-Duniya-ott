import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Logo } from "../components/Logo";
import { useFindTitle, useTitles } from "../lib/catalog";

export function AuthLayout({ children }: { children: ReactNode }) {
  const findTitle = useFindTitle();
  const titles = useTitles();
  const bg = (findTitle("t10") ?? titles[0]).backdrop;
  return (
    <div className="min-h-screen relative isolate flex flex-col bg-bg">
      <div className="absolute inset-0 -z-10">
        <img
          src={bg}
          alt=""
          aria-hidden
          className="w-full h-full object-cover animate-ken-burns"
        />
        <div className="absolute inset-0 bg-black/65" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(0,0,0,0.7))]" />
      </div>
      <header className="px-4 md:px-12 py-5 md:py-7 flex items-center justify-between">
        <Link to="/" aria-label="StreamFlix home">
          <Logo size="lg" />
        </Link>
        <Link to="/" className="text-sm text-ink-dim hover:text-ink">
          ← Back home
        </Link>
      </header>
      <main className="flex-1 flex items-center justify-center px-4 py-8">{children}</main>
      <footer className="px-4 md:px-12 py-6 text-xs text-ink-dim border-t border-white/5 bg-bg/60">
        © {new Date().getFullYear()} StreamFlix concept — for design demonstration.
      </footer>
    </div>
  );
}
