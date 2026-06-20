import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { AuthLayout } from "./AuthLayout";
import { useApp } from "../context/AppContext";
import { cn } from "../lib/format";

const PLANS = [
  { name: "Basic", price: "$7.99", quality: "720p", screens: "1 screen", download: false },
  { name: "Standard", price: "$13.99", quality: "1080p", screens: "2 screens", download: true },
  { name: "Premium", price: "$19.99", quality: "4K + HDR", screens: "4 screens", download: true },
];

export default function Signup() {
  const [sp] = useSearchParams();
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState(sp.get("email") ?? "");
  const [password, setPassword] = useState("");
  const [plan, setPlan] = useState("Standard");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { login } = useApp();

  const finish = async () => {
    setBusy(true);
    await new Promise((r) => setTimeout(r, 700));
    login(email);
    setBusy(false);
    navigate("/profiles");
  };

  return (
    <AuthLayout>
      <div className="w-full max-w-xl bg-black/75 backdrop-blur-md rounded-xl px-6 md:px-12 py-10 shadow-card animate-fade-up">
        <Steps step={step} />

        {step === 0 && (
          <>
            <h1 className="font-display text-4xl md:text-5xl mt-6">
              Welcome back!<br />Joining is easy.
            </h1>
            <p className="mt-3 text-ink-dim">
              Enter your email to create or restart your membership.
            </p>
            <div className="mt-6 space-y-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full h-14 px-4 bg-white/10 rounded-md border focus:border-white/40 border-transparent outline-none"
              />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (6+ characters)"
                className="w-full h-14 px-4 bg-white/10 rounded-md border focus:border-white/40 border-transparent outline-none"
              />
              <button
                onClick={() => setStep(1)}
                disabled={!email.includes("@") || password.length < 4}
                className="btn-primary w-full h-12 text-base"
              >
                Next <ArrowRight size={18} />
              </button>
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <h1 className="font-display text-4xl md:text-5xl mt-6">Choose your plan.</h1>
            <p className="mt-2 text-ink-dim">No commitments. Cancel online anytime.</p>
            <div className="mt-6 space-y-3">
              {PLANS.map((p) => (
                <button
                  key={p.name}
                  onClick={() => setPlan(p.name)}
                  className={cn(
                    "w-full text-left rounded-lg p-4 border transition-all",
                    plan === p.name
                      ? "border-brand-500 bg-brand-500/10 shadow-glow"
                      : "border-white/10 hover:border-white/30 bg-white/5"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "w-5 h-5 rounded-full border-2 flex items-center justify-center",
                        plan === p.name ? "border-brand-500 bg-brand-500" : "border-white/30"
                      )}
                    >
                      {plan === p.name && <Check size={12} />}
                    </span>
                    <div className="font-semibold text-lg flex-1">{p.name}</div>
                    <div className="text-right">
                      <div className="font-display text-2xl">{p.price}</div>
                      <div className="text-xs text-ink-dim">/mo</div>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs text-ink-dim pl-8">
                    <span className="chip">{p.quality}</span>
                    <span className="chip">{p.screens}</span>
                    {p.download && <span className="chip">Downloads</span>}
                  </div>
                </button>
              ))}
              <button onClick={() => setStep(2)} className="btn-primary w-full h-12 text-base">
                Continue <ArrowRight size={18} />
              </button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h1 className="font-display text-4xl md:text-5xl mt-6">Payment.</h1>
            <p className="mt-2 text-ink-dim">Demo only — no card will be charged.</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <input
                placeholder="Card number"
                className="col-span-2 h-12 px-4 bg-white/10 rounded-md outline-none border border-transparent focus:border-white/40"
                defaultValue="4242 4242 4242 4242"
              />
              <input
                placeholder="MM/YY"
                className="h-12 px-4 bg-white/10 rounded-md outline-none border border-transparent focus:border-white/40"
                defaultValue="12/29"
              />
              <input
                placeholder="CVC"
                className="h-12 px-4 bg-white/10 rounded-md outline-none border border-transparent focus:border-white/40"
                defaultValue="123"
              />
              <input
                placeholder="Name on card"
                className="col-span-2 h-12 px-4 bg-white/10 rounded-md outline-none border border-transparent focus:border-white/40"
                defaultValue="Alok P"
              />
              <button
                onClick={finish}
                disabled={busy}
                className="col-span-2 btn-primary h-12 text-base"
              >
                {busy ? (
                  <>
                    <Loader2 size={18} className="animate-spin" /> Activating…
                  </>
                ) : (
                  <>Start membership</>
                )}
              </button>
            </div>
            <p className="mt-4 text-xs text-ink-muted">
              By clicking "Start membership" you agree to our Terms of Use and acknowledge our Privacy Statement.
            </p>
          </>
        )}

        <div className="mt-8 text-sm text-ink-dim">
          Already a member?{" "}
          <Link to="/login" className="text-ink font-semibold hover:underline">
            Sign in.
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}

function Steps({ step }: { step: number }) {
  const labels = ["Account", "Plan", "Payment"];
  return (
    <ol className="flex items-center gap-2 text-xs uppercase tracking-widest text-ink-dim">
      {labels.map((l, i) => (
        <li key={l} className="flex items-center gap-2">
          <span
            className={cn(
              "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold",
              i <= step ? "bg-brand-500 text-white" : "bg-white/10"
            )}
          >
            {i + 1}
          </span>
          <span className={cn(i <= step && "text-ink")}>{l}</span>
          {i < labels.length - 1 && <span className="text-white/20">›</span>}
        </li>
      ))}
    </ol>
  );
}
