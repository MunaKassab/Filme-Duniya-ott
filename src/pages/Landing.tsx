import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Download,
  Film,
  Globe,
  Mic2,
  Monitor,
  Smartphone,
  Tv,
} from "lucide-react";
import { Logo } from "../components/Logo";
import { useFindTitle, useTitles } from "../lib/catalog";
import { cn } from "../lib/format";

const FAQ = [
  {
    q: "What is StreamFlix?",
    a: "StreamFlix is a premium streaming service that lets you watch a wide range of award-winning movies, hit series, anime, and originals — on thousands of internet-connected devices.",
  },
  {
    q: "How much does StreamFlix cost?",
    a: "Watch StreamFlix on your phone, tablet, smart TV, laptop, or streaming device, all for one fixed monthly fee. Plans start at $7.99/month. No surprise costs, no contracts.",
  },
  {
    q: "Where can I watch?",
    a: "Watch anywhere, anytime. Sign in with your StreamFlix account on any device that offers the StreamFlix app — phones, tablets, smart TVs, game consoles, and the web.",
  },
  {
    q: "How do I cancel?",
    a: "StreamFlix is flexible. There are no annoying contracts and no commitments. You can easily cancel your account online in two clicks.",
  },
  {
    q: "What can I watch on StreamFlix?",
    a: "StreamFlix has an extensive library of feature films, documentaries, TV shows, anime, award-winning StreamFlix originals, and more. Watch as much as you want, anytime you want.",
  },
  {
    q: "Is StreamFlix good for kids?",
    a: "The StreamFlix Kids experience is included in your membership to give parents control while kids enjoy family-friendly TV shows and films in their own space.",
  },
];

const PLANS = [
  {
    name: "Basic",
    price: "$7.99",
    quality: "Good",
    resolution: "720p",
    screens: 1,
    devices: 1,
    download: false,
    highlight: false,
  },
  {
    name: "Standard",
    price: "$13.99",
    quality: "Better",
    resolution: "1080p",
    screens: 2,
    devices: 2,
    download: true,
    highlight: true,
  },
  {
    name: "Premium",
    price: "$19.99",
    quality: "Best",
    resolution: "4K + HDR",
    screens: 4,
    devices: 6,
    download: true,
    highlight: false,
  },
];

export default function Landing() {
  const [email, setEmail] = useState("");
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const navigate = useNavigate();
  const titles = useTitles();
  const findTitle = useFindTitle();

  // Pick a strong hero (fallback to first title if id missing)
  const featured = findTitle("t1") ?? titles[0];

  const getStarted = (e?: React.FormEvent) => {
    e?.preventDefault();
    navigate(`/signup${email ? `?email=${encodeURIComponent(email)}` : ""}`);
  };

  return (
    <div className="min-h-screen bg-bg text-ink">
      {/* HERO */}
      <section className="relative isolate min-h-[88svh] flex flex-col">
        <div className="absolute inset-0 -z-10">
          <img
            src={featured.backdrop}
            alt=""
            aria-hidden
            className="w-full h-full object-cover animate-ken-burns"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-bg" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(229,9,20,0.2),transparent_60%)]" />
        </div>

        <header className="px-4 md:px-10 py-5 md:py-7 flex items-center justify-between">
          <Logo size="lg" />
          <div className="flex items-center gap-2 md:gap-3">
            <select aria-label="Language" className="hidden md:flex bg-black/40 border border-white/20 rounded px-2 py-1.5 text-sm">
              <option>English</option>
              <option>Español</option>
              <option>हिन्दी</option>
            </select>
            <Link to="/login" className="btn-primary">
              Sign In
            </Link>
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center px-4 py-12 md:py-20">
          <div className="text-center max-w-3xl mx-auto animate-fade-up">
            <div className="inline-flex items-center gap-2 chip mb-6 backdrop-blur">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
              Over 12,000 titles, refreshed weekly
            </div>
            <h1 className="font-display text-5xl sm:text-6xl md:text-8xl leading-[0.95] tracking-tight text-shadow-lg">
              Cinema, on
              <span className="block gradient-brand">your terms.</span>
            </h1>
            <p className="mt-5 text-lg md:text-2xl text-ink-dim text-shadow">
              Unlimited movies, series & originals. Watch anywhere. Cancel anytime.
            </p>
            <p className="mt-2 text-sm md:text-base text-ink-dim">
              Ready to watch? Enter your email to create or restart your membership.
            </p>
            <form
              onSubmit={getStarted}
              className="mt-6 flex flex-col sm:flex-row items-stretch gap-3 max-w-2xl mx-auto"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="flex-1 h-14 px-4 rounded-md bg-black/60 backdrop-blur border border-white/20 text-base placeholder:text-ink-muted focus:border-white outline-none"
                aria-label="Email address"
              />
              <button type="submit" className="btn-primary h-14 px-6 text-lg">
                Get Started <ArrowRight size={20} />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* SECTIONS */}
      <Divider />

      <FeatureSplit
        eyebrow="Made for the big screen"
        title="Enjoy on your TV."
        body="Watch on smart TVs, PlayStation, Xbox, Chromecast, Apple TV, Blu-ray players, and more — all in beautiful 4K HDR."
        media={
          <div className="relative">
            <Tv className="absolute inset-0 m-auto text-white/10" size={120} />
            <video
              autoPlay
              loop
              muted
              playsInline
              className="rounded-md shadow-card"
              poster={(findTitle("t16") ?? featured).backdrop}
            >
              <source src="" type="video/mp4" />
            </video>
          </div>
        }
        reverse={false}
      />
      <Divider />

      <FeatureSplit
        eyebrow="Travel light"
        title="Download your shows to watch offline."
        body="Save your favourites easily and always have something to watch on the plane, the train, or anywhere life takes you."
        media={
          <div className="relative w-full max-w-md mx-auto">
            <div className="rounded-2xl glass shadow-card p-4 flex items-center gap-3">
              <img
                src={(findTitle("t1") ?? featured).poster}
                alt=""
                className="w-14 h-20 rounded-md object-cover"
              />
              <div>
                <div className="text-xs uppercase tracking-wider text-ink-dim">
                  Downloading…
                </div>
                <div className="font-semibold">The Crimson Hour</div>
                <div className="mt-1 text-xs text-emerald-400 flex items-center gap-1.5">
                  <Download size={12} /> Ready in 4s
                </div>
              </div>
            </div>
          </div>
        }
        reverse
      />
      <Divider />

      <FeatureSplit
        eyebrow="Watch everywhere"
        title="Stream unlimited films and TV — anywhere."
        body="Watch on your phone, tablet, laptop and TV without paying more. Pick up where you left off across all your devices."
        media={
          <div className="grid grid-cols-3 gap-3 max-w-md">
            <div className="aspect-[3/4] rounded-md overflow-hidden shadow-card">
              <img src={titles[5].poster} alt="" className="w-full h-full object-cover" />
            </div>
            <div className="aspect-[3/4] rounded-md overflow-hidden shadow-card translate-y-6">
              <img src={titles[9].poster} alt="" className="w-full h-full object-cover" />
            </div>
            <div className="aspect-[3/4] rounded-md overflow-hidden shadow-card">
              <img src={titles[15].poster} alt="" className="w-full h-full object-cover" />
            </div>
          </div>
        }
        reverse={false}
      />
      <Divider />

      <FeatureSplit
        eyebrow="A safe space for kids"
        title="Create profiles for the whole family."
        body="Send kids on adventures with their favorite characters in a space made just for them — free with your membership."
        media={
          <div className="relative w-full max-w-md mx-auto bg-bg-card rounded-2xl shadow-card p-6 border border-white/10">
            <div className="flex items-center gap-3">
              <span className="w-14 h-14 rounded-md bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-3xl">
                🐼
              </span>
              <div>
                <div className="text-xs text-ink-dim">Kids profile</div>
                <div className="font-display text-2xl">Mini</div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <Pill icon={<Check size={12} />}>Age-appropriate</Pill>
              <Pill icon={<Check size={12} />}>Parent controls</Pill>
              <Pill icon={<Check size={12} />}>Picture-in-picture</Pill>
              <Pill icon={<Check size={12} />}>Bright UI</Pill>
            </div>
          </div>
        }
        reverse
      />

      {/* PLANS */}
      <section className="relative py-20 md:py-28 px-4 md:px-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-display text-4xl md:text-6xl text-center">
            Pick the plan that's <span className="gradient-brand">right for you</span>
          </h2>
          <p className="mt-4 text-center text-ink-dim text-lg">
            Watch all you want. Ad-free. No commitments. Change or cancel any time.
          </p>
          <div className="mt-12 grid md:grid-cols-3 gap-5">
            {PLANS.map((p) => (
              <div
                key={p.name}
                className={cn(
                  "relative rounded-2xl p-6 md:p-8 transition-all",
                  p.highlight
                    ? "bg-gradient-to-br from-brand-600 to-brand-800 shadow-glow scale-[1.02]"
                    : "bg-bg-card border border-white/10 hover:border-white/30"
                )}
              >
                {p.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 chip bg-white text-bg font-bold">
                    Most popular
                  </span>
                )}
                <div className="text-sm uppercase tracking-widest text-ink-dim">{p.name}</div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="font-display text-5xl">{p.price}</span>
                  <span className="text-ink-dim">/mo</span>
                </div>
                <ul className="mt-6 space-y-3 text-sm">
                  <Feature ok>{p.quality} video quality</Feature>
                  <Feature ok>{p.resolution} resolution</Feature>
                  <Feature ok>
                    {p.screens} {p.screens > 1 ? "screens" : "screen"} at a time
                  </Feature>
                  <Feature ok>
                    {p.devices} {p.devices > 1 ? "devices" : "device"} to download
                  </Feature>
                  <Feature ok={p.download}>Offline downloads</Feature>
                  <Feature ok>Ad-free</Feature>
                  <Feature ok>Cancel anytime</Feature>
                </ul>
                <button
                  onClick={() => navigate("/signup")}
                  className={cn(
                    "mt-7 w-full",
                    p.highlight ? "btn-white" : "btn-secondary"
                  )}
                >
                  Choose {p.name}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <section className="py-12 border-t border-white/5">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <Stat icon={<Film size={24} />} value="12K+" label="Titles" />
          <Stat icon={<Globe size={24} />} value="190+" label="Countries" />
          <Stat icon={<Mic2 size={24} />} value="45" label="Audio tracks" />
          <Stat icon={<Smartphone size={24} />} value="∞" label="Devices" />
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 md:py-28 px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="font-display text-4xl md:text-6xl text-center">
            Frequently Asked Questions
          </h2>
          <div className="mt-10 space-y-3">
            {FAQ.map((f, i) => (
              <div key={i} className="rounded-md overflow-hidden bg-bg-card border border-white/5">
                <button
                  onClick={() => setFaqOpen(faqOpen === i ? null : i)}
                  className="w-full flex items-center justify-between gap-4 px-5 md:px-7 py-5 text-left text-base md:text-xl hover:bg-white/5"
                  aria-expanded={faqOpen === i ? "true" : "false"}
                >
                  <span>{f.q}</span>
                  <ChevronDown
                    className={cn(
                      "shrink-0 transition-transform",
                      faqOpen === i && "rotate-180"
                    )}
                  />
                </button>
                <div
                  className={cn(
                    "grid transition-all duration-300",
                    faqOpen === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 md:px-7 pb-5 text-ink-dim leading-relaxed">{f.a}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={getStarted}
            className="mt-12 flex flex-col sm:flex-row items-stretch gap-3"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="flex-1 h-14 px-4 rounded-md bg-black/60 border border-white/20 text-base placeholder:text-ink-muted focus:border-white outline-none"
              aria-label="Email address"
            />
            <button type="submit" className="btn-primary h-14 px-6 text-lg">
              Get Started <ArrowRight size={20} />
            </button>
          </form>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/5 py-12 px-4">
        <div className="max-w-5xl mx-auto text-ink-dim text-sm">
          <p className="mb-6">Questions? Call 1-800-STREAM</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              "FAQ",
              "Investor Relations",
              "Privacy",
              "Speed Test",
              "Help Center",
              "Jobs",
              "Cookie Preferences",
              "Legal Notices",
              "Account",
              "Ways to Watch",
              "Corporate Info",
              "Only on StreamFlix",
              "Media Center",
              "Terms of Use",
              "Contact Us",
              "Gift Cards",
            ].map((l) => (
              <a key={l} href="#" className="hover:underline">
                {l}
              </a>
            ))}
          </div>
          <div className="mt-8 flex items-center justify-between">
            <select aria-label="Language" className="bg-bg-card border border-white/20 rounded px-2 py-1.5">
              <option>English</option>
              <option>Español</option>
            </select>
            <div className="flex items-center gap-2 text-ink-muted">
              <Monitor size={16} /> StreamFlix concept
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Divider() {
  return <div className="h-2 bg-gradient-to-r from-transparent via-white/10 to-transparent" />;
}

function FeatureSplit({
  eyebrow,
  title,
  body,
  media,
  reverse,
}: {
  eyebrow: string;
  title: string;
  body: string;
  media: React.ReactNode;
  reverse: boolean;
}) {
  return (
    <section className="py-20 md:py-28 px-4 md:px-8 bg-bg">
      <div
        className={cn(
          "max-w-6xl mx-auto grid md:grid-cols-2 gap-10 md:gap-16 items-center",
          reverse && "md:[&>*:first-child]:order-2"
        )}
      >
        <div>
          <div className="text-xs uppercase tracking-[0.3em] text-brand-400 font-bold mb-3">
            {eyebrow}
          </div>
          <h2 className="font-display text-4xl md:text-6xl leading-[1.02]">{title}</h2>
          <p className="mt-5 text-lg text-ink-dim leading-relaxed">{body}</p>
        </div>
        <div className="flex items-center justify-center">{media}</div>
      </div>
    </section>
  );
}

function Feature({ ok, children }: { ok?: boolean; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <span
        className={cn(
          "mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0",
          ok ? "bg-emerald-500/20 text-emerald-300" : "bg-white/10 text-ink-muted"
        )}
      >
        {ok ? <Check size={11} /> : <span>—</span>}
      </span>
      <span className={cn(ok ? "" : "text-ink-muted line-through")}>{children}</span>
    </li>
  );
}

function Pill({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-1.5 bg-white/5 rounded-md px-2 py-1.5 text-ink-dim">
      <span className="text-emerald-400">{icon}</span>
      {children}
    </div>
  );
}

function Stat({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div>
      <div className="text-ink-dim flex items-center justify-center mb-2">{icon}</div>
      <div className="font-display text-3xl md:text-4xl">{value}</div>
      <div className="text-xs uppercase tracking-widest text-ink-muted mt-1">{label}</div>
    </div>
  );
}
