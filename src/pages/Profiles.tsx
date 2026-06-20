import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Pencil, Plus } from "lucide-react";
import { useApp } from "../context/AppContext";
import { Logo } from "../components/Logo";
import { cn } from "../lib/format";

export default function Profiles() {
  const { profiles, selectProfile } = useApp();
  const [editing, setEditing] = useState(false);
  const navigate = useNavigate();

  const pick = (id: string) => {
    selectProfile(id);
    navigate("/browse");
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <header className="px-4 md:px-12 py-5 md:py-7 flex items-center justify-between">
        <Logo size="lg" />
        <button
          onClick={() => setEditing((v) => !v)}
          className="text-sm text-ink-dim hover:text-ink uppercase tracking-widest"
        >
          {editing ? "Done" : "Manage profiles"}
        </button>
      </header>
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-3xl text-center animate-fade-up">
          <h1 className="font-display text-4xl md:text-6xl">Who's watching?</h1>
          <p className="mt-3 text-ink-dim">Select a profile to continue</p>

          <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5 md:gap-7 place-items-center">
            {profiles.map((p) => (
              <button
                key={p.id}
                onClick={() => pick(p.id)}
                className="group flex flex-col items-center gap-3 outline-none"
              >
                <div className="relative">
                  <div
                    className={cn(
                      "relative w-24 h-24 md:w-32 md:h-32 rounded-2xl bg-gradient-to-br shadow-card overflow-hidden flex items-center justify-center text-5xl md:text-6xl transition-all duration-300",
                      p.color,
                      "group-hover:scale-110 group-hover:ring-4 group-hover:ring-white/80"
                    )}
                  >
                    <span aria-hidden>{p.avatar}</span>
                    {editing && (
                      <span className="absolute inset-0 bg-black/55 flex items-center justify-center">
                        <Pencil size={28} />
                      </span>
                    )}
                  </div>
                  {p.isKid && (
                    <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 chip bg-bg-card text-ink-dim border border-white/15">
                      Kids
                    </span>
                  )}
                </div>
                <span className="text-ink-dim group-hover:text-ink transition-colors text-sm md:text-base font-medium mt-2">
                  {p.name}
                </span>
              </button>
            ))}
            {/* Add profile slot */}
            <button
              disabled
              className="flex flex-col items-center gap-3 opacity-50 cursor-not-allowed"
            >
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl border-2 border-dashed border-white/15 flex items-center justify-center">
                <Plus size={32} className="text-ink-dim" />
              </div>
              <span className="text-ink-dim text-sm md:text-base">Add profile</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
