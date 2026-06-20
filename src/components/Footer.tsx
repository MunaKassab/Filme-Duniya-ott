import { Globe, Mail, MessageCircle, Send, Share2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-16 md:mt-24 border-t border-white/5 bg-bg-elev/40 pt-12 pb-10">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 lg:px-12">
        <div className="flex flex-wrap items-center gap-4 mb-8 text-ink-dim">
          <a aria-label="Community" href="#" className="hover:text-ink"><Globe size={20} /></a>
          <a aria-label="Chat" href="#" className="hover:text-ink"><MessageCircle size={20} /></a>
          <a aria-label="Share" href="#" className="hover:text-ink"><Share2 size={20} /></a>
          <a aria-label="Newsletter" href="#" className="hover:text-ink"><Send size={20} /></a>
          <a aria-label="Email" href="#" className="hover:text-ink"><Mail size={20} /></a>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-ink-dim">
          {[
            "Audio Description",
            "Help Center",
            "Gift Cards",
            "Media Center",
            "Investor Relations",
            "Jobs",
            "Terms of Use",
            "Privacy",
            "Legal Notices",
            "Cookie Preferences",
            "Corporate Information",
            "Contact Us",
          ].map((l) => (
            <a key={l} href="#" className="hover:text-ink hover:underline">
              {l}
            </a>
          ))}
        </div>
        <div className="mt-8 text-xs text-ink-muted">
          © {new Date().getFullYear()} StreamFlix — concept project. Imagery from picsum.photos. Inspired by the Netflix design language for educational purposes.
        </div>
      </div>
    </footer>
  );
}
