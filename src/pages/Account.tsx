import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  CreditCard,
  Download,
  Globe,
  LogOut,
  Monitor,
  Shield,
  Wifi,
} from "lucide-react";
import { AppLayout } from "../components/AppLayout";
import { useApp } from "../context/AppContext";
import { cn } from "../lib/format";

const TABS = [
  { id: "membership", label: "Membership", icon: <CreditCard size={16} /> },
  { id: "security", label: "Security", icon: <Shield size={16} /> },
  { id: "playback", label: "Playback", icon: <Monitor size={16} /> },
  { id: "downloads", label: "Downloads", icon: <Download size={16} /> },
  { id: "notifications", label: "Notifications", icon: <Bell size={16} /> },
];

export default function Account() {
  const [tab, setTab] = useState("membership");
  const { user, profile, logout } = useApp();
  const navigate = useNavigate();

  return (
    <AppLayout>
      <div className="pt-24 md:pt-28 max-w-5xl mx-auto px-4 md:px-8 pb-12">
        <h1 className="font-display text-4xl md:text-6xl">Account</h1>
        <p className="mt-2 text-ink-dim">
          Manage your profile, plan, and preferences.
        </p>

        {/* Identity card */}
        <div className="mt-8 rounded-2xl bg-gradient-to-br from-bg-card to-bg-elev border border-white/10 p-5 md:p-7 flex items-center gap-4 md:gap-6">
          <div
            className={cn(
              "w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-gradient-to-br flex items-center justify-center text-3xl md:text-4xl shadow-card",
              profile?.color ?? "from-brand-500 to-brand-700"
            )}
          >
            {profile?.avatar ?? "🦊"}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs uppercase tracking-widest text-ink-dim">
              Premium Member
            </div>
            <div className="font-display text-2xl md:text-3xl truncate">
              {user?.name ?? "Guest"}
            </div>
            <div className="text-sm text-ink-dim truncate">
              {user?.email ?? "—"}
            </div>
          </div>
          <button
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="btn-ghost"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>

        {/* Tabs */}
        <div className="mt-8 grid md:grid-cols-[220px_1fr] gap-6">
          <nav className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "px-3 py-2.5 rounded-md text-sm flex items-center gap-2 transition-colors whitespace-nowrap",
                  tab === t.id
                    ? "bg-white/10 text-ink"
                    : "text-ink-dim hover:bg-white/5 hover:text-ink"
                )}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </nav>

          <div className="space-y-3">
            {tab === "membership" && (
              <>
                <Card title="Current plan">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-display text-3xl">{user?.plan ?? "Premium"}</div>
                      <div className="text-sm text-ink-dim mt-1">
                        4K + HDR · 4 screens · Downloads on 6 devices
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-semibold">$19.99/mo</div>
                      <button className="text-sm text-brand-400 hover:underline mt-1">
                        Change plan
                      </button>
                    </div>
                  </div>
                </Card>
                <Card title="Payment method">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-8 rounded bg-gradient-to-br from-cyan-500 to-blue-700 flex items-center justify-center text-xs font-bold">
                      VISA
                    </div>
                    <div>
                      <div className="font-semibold">•••• 4242</div>
                      <div className="text-xs text-ink-dim">Expires 12/29</div>
                    </div>
                    <div className="flex-1" />
                    <button className="btn-ghost">Update</button>
                  </div>
                </Card>
                <Card title="Billing">
                  <div className="text-sm text-ink-dim">Next billing date: <span className="text-ink">June 27, 2026</span></div>
                </Card>
              </>
            )}
            {tab === "security" && (
              <>
                <Card title="Email">
                  <Row label={user?.email ?? "—"} action="Change" />
                </Card>
                <Card title="Password">
                  <Row label="Last changed 3 months ago" action="Change" />
                </Card>
                <Card title="Two-factor authentication">
                  <Toggle label="Require 2FA at every sign-in" defaultOn />
                </Card>
                <Card title="Active devices">
                  <div className="space-y-2">
                    {[
                      { name: "Chrome on Windows", where: "Bengaluru, IN", current: true },
                      { name: "Living Room TV", where: "Living room", current: false },
                      { name: "iPhone 15", where: "Mobile", current: false },
                    ].map((d) => (
                      <div key={d.name} className="flex items-center gap-3 p-2 rounded hover:bg-white/5">
                        <Monitor size={16} className="text-ink-dim" />
                        <div className="flex-1">
                          <div className="text-sm">
                            {d.name}{" "}
                            {d.current && (
                              <span className="ml-2 chip bg-emerald-500/15 text-emerald-300">
                                This device
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-ink-dim">{d.where}</div>
                        </div>
                        {!d.current && (
                          <button className="text-xs text-brand-400 hover:underline">
                            Sign out
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>
              </>
            )}
            {tab === "playback" && (
              <>
                <Card title="Autoplay">
                  <Toggle label="Autoplay next episode" defaultOn />
                  <Toggle label="Autoplay previews while browsing" defaultOn />
                </Card>
                <Card title="Default quality">
                  <select aria-label="Default quality" className="bg-bg-card border border-white/10 rounded px-3 py-2 text-sm">
                    <option>Auto (recommended)</option>
                    <option>High (4K)</option>
                    <option>Medium (1080p)</option>
                    <option>Low (480p)</option>
                  </select>
                </Card>
                <Card title="Subtitles">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <Select label="Language" options={["English", "Spanish", "Japanese"]} />
                    <Select label="Style" options={["Default", "Large", "Yellow on black"]} />
                  </div>
                </Card>
              </>
            )}
            {tab === "downloads" && (
              <>
                <Card title="Downloads">
                  <Toggle label="Smart downloads" defaultOn />
                  <Toggle label="Download in HD when on Wi-Fi" defaultOn />
                </Card>
                <Card title="Storage">
                  <div className="text-sm text-ink-dim mb-2">12.4 GB used of 32 GB allotted</div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full w-[38%] bg-gradient-to-r from-brand-500 to-brand-700" />
                  </div>
                </Card>
                <Card title="Network">
                  <Row label="Cellular data" action={<span className="inline-flex items-center gap-1 text-ink-dim"><Wifi size={14}/> Wi-Fi only</span>} />
                </Card>
              </>
            )}
            {tab === "notifications" && (
              <>
                <Card title="Email">
                  <Toggle label="New releases & recommendations" defaultOn />
                  <Toggle label="StreamFlix announcements" />
                </Card>
                <Card title="Push">
                  <Toggle label="When new episodes are added to my shows" defaultOn />
                  <Toggle label="Upcoming releases I follow" defaultOn />
                </Card>
                <Card title="Region & language">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <Select label="Language" options={["English", "Español", "हिन्दी", "日本語"]} icon={<Globe size={14} />} />
                    <Select label="Region" options={["India", "United States", "United Kingdom"]} />
                  </div>
                </Card>
              </>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl bg-bg-card border border-white/10 p-5">
      <h2 className="text-sm uppercase tracking-widest text-ink-dim mb-3">{title}</h2>
      {children}
    </section>
  );
}

function Row({
  label,
  action,
}: {
  label: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="text-sm">{label}</div>
      <div className="flex-1" />
      {typeof action === "string" ? (
        <button className="text-sm text-brand-400 hover:underline">{action}</button>
      ) : (
        action
      )}
    </div>
  );
}

function Toggle({
  label,
  defaultOn,
}: {
  label: string;
  defaultOn?: boolean;
}) {
  const [on, setOn] = useState(!!defaultOn);
  return (
    <label className="flex items-center gap-3 py-1.5 cursor-pointer">
      <button
        type="button"
        onClick={() => setOn((v) => !v)}
        aria-pressed={on ? "true" : "false"}
        className={cn(
          "w-10 h-6 rounded-full relative transition-colors",
          on ? "bg-brand-500" : "bg-white/15"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform",
            on && "translate-x-4"
          )}
        />
      </button>
      <span className="text-sm">{label}</span>
    </label>
  );
}

function Select({
  label,
  options,
  icon,
}: {
  label: string;
  options: string[];
  icon?: React.ReactNode;
}) {
  return (
    <label className="block">
      <div className="text-xs uppercase tracking-widest text-ink-dim mb-1 flex items-center gap-1.5">
        {icon}
        {label}
      </div>
      <select className="w-full bg-bg-elev border border-white/10 rounded px-3 py-2 text-sm hover:border-white/30">
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

