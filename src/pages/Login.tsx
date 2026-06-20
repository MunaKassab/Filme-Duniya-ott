import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { AuthLayout } from "./AuthLayout";
import { useApp } from "../context/AppContext";

export default function Login() {
  const [email, setEmail] = useState("demo@streamflix.app");
  const [password, setPassword] = useState("••••••••");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const navigate = useNavigate();
  const { login } = useApp();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (!email.includes("@")) {
      setErr("Please enter a valid email.");
      return;
    }
    if (password.length < 4) {
      setErr("Password must be at least 4 characters.");
      return;
    }
    setBusy(true);
    await new Promise((r) => setTimeout(r, 600));
    login(email);
    setBusy(false);
    navigate("/profiles");
  };

  return (
    <AuthLayout>
      <div className="w-full max-w-md bg-black/75 backdrop-blur-md rounded-xl px-6 md:px-12 py-10 shadow-card animate-fade-up">
        <h1 className="font-display text-4xl md:text-5xl">Sign in</h1>
        <p className="mt-2 text-ink-dim text-sm">Welcome back. Pick up right where you left off.</p>

        <form onSubmit={submit} className="mt-7 space-y-3">
          <Field
            label="Email address"
            value={email}
            type="email"
            autoComplete="email"
            onChange={setEmail}
          />
          <Field
            label="Password"
            value={password}
            type={show ? "text" : "password"}
            autoComplete="current-password"
            onChange={setPassword}
            adornment={
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="text-ink-dim hover:text-ink p-2"
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            }
          />

          {err && (
            <div className="text-sm text-brand-300 bg-brand-900/30 border border-brand-900/60 rounded-md px-3 py-2">
              {err}
            </div>
          )}

          <button type="submit" disabled={busy} className="btn-primary w-full h-12 mt-2 text-base">
            {busy ? (
              <>
                <Loader2 size={18} className="animate-spin" /> Signing in…
              </>
            ) : (
              "Sign In"
            )}
          </button>

          <div className="flex items-center justify-between text-sm pt-1">
            <label className="flex items-center gap-2 text-ink-dim">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="accent-brand-500"
              />
              Remember me
            </label>
            <a href="#" className="text-ink-dim hover:underline">Need help?</a>
          </div>
        </form>

        <div className="mt-8 text-sm text-ink-dim">
          New to StreamFlix?{" "}
          <Link to="/signup" className="text-ink font-semibold hover:underline">
            Sign up now.
          </Link>
        </div>

        <div className="mt-6 text-xs text-ink-muted leading-relaxed">
          This page is protected by demo CAPTCHA to ensure you're not a bot.
        </div>
      </div>
    </AuthLayout>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
  adornment,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoComplete?: string;
  adornment?: React.ReactNode;
}) {
  return (
    <label className="relative block">
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        placeholder=" "
        className="peer w-full h-14 px-4 pt-5 bg-white/10 rounded-md border border-transparent focus:border-white/30 outline-none text-base"
      />
      <span className="absolute left-4 top-1.5 text-xs text-ink-dim peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base peer-focus:top-1.5 peer-focus:-translate-y-0 peer-focus:text-xs transition-all pointer-events-none">
        {label}
      </span>
      {adornment && (
        <span className="absolute right-2 top-1/2 -translate-y-1/2">{adornment}</span>
      )}
    </label>
  );
}
