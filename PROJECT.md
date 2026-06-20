# StreamFlix — Project Documentation

This is the canonical project documentation. For a 60-second overview see [README.md](README.md); for the license and non-affiliation notice see [LICENSE](LICENSE).

---

## 1. What this project is

A frontend implementation of **StreamFlix**, a Netflix-style subscription VOD product. It was built from the agent prompt in [`../netflix-clone-multi-agent-prompt.md`](../netflix-clone-multi-agent-prompt.md), which specifies a MERN + Flutter system. This repo focuses on the part the user actually sees: a **premium, fully responsive web client** that doubles as a PWA-installable mobile app and plays **real HLS video** via `hls.js` against a public test stream.

### Design goals

1. **Premium feel, not generic.** Cinematic dark UI, real motion, considered typography, hover detail that rewards exploration.
2. **Works on any device.** Phone, tablet, laptop, TV browser — same codebase, layout adapts.
3. **End-to-end vertical slice that's real.** The critical user journey from the brief works for real: sign in → pick profile → home → search → detail → play (real HLS) → resume from saved position → My List.
4. **Backend swap is a one-file change.** All catalog reads go through `lib/catalog` hooks; pages never import from `data/*`.
5. **Zero magic.** No CSS-in-JS runtime, no state library. Tailwind + Context + Router + a few hand-rolled hooks is the whole stack.

---

## 2. Tech stack

| Layer | Choice |
|---|---|
| Framework | React 19 + TypeScript |
| Build | Vite |
| Styling | Tailwind CSS 3 (design tokens in `tailwind.config.js`) |
| Routing | React Router 7 with a small `Protected` guard |
| State | React Context + validated `localStorage` |
| Video | `hls.js` driving a real `<video>` element |
| PWA | `vite-plugin-pwa` (generates manifest + service worker) |
| Icons | `lucide-react` |
| Icon generation | `sharp` script (`scripts/gen-icons.mjs`) |
| Tests | Playwright (one smoke test of the critical journey) |

---

## 3. Architecture at a glance

```
                              ┌─────────────────┐
                              │  BrowserRouter  │
                              └────────┬────────┘
                                       │
                              ┌────────▼────────┐
                              │  AppProvider    │  ← validated localStorage
                              │  (state + API)  │
                              └────────┬────────┘
                                       │
                              ┌────────▼────────┐
                              │   <App/>        │
                              │  routes + guard │
                              └────────┬────────┘
                                       │
        ┌──────────────┬───────────────┼──────────────┬───────────────┐
        │              │               │              │               │
   ┌────▼───┐    ┌─────▼────┐   ┌──────▼──────┐  ┌────▼────┐    ┌─────▼─────┐
   │ Public │    │ Auth     │   │ AppLayout   │  │ Profile │    │  Watch    │
   │ Landing│    │ Login    │   │  (navbar +  │  │ picker  │    │  hls.js + │
   │        │    │ Signup   │   │   footer)   │  │         │    │  <video>  │
   └────────┘    └──────────┘   │   Browse,   │  └─────────┘    └───────────┘
                                │   Search,   │
                                │   MyList,   │
                                │   Account   │
                                └─────────────┘
                                       │
                                       ▼
                              ┌────────────────┐
                              │  lib/catalog   │  ← only file that knows
                              │  useTitles(),  │    where the catalog data
                              │  useHomeRows() │    comes from
                              │  useFindTitle()│
                              └────────────────┘
                                       │
                                       ▼
                              ┌────────────────┐
                              │   data/*       │  ← mock today;
                              │                │    fetch() tomorrow
                              └────────────────┘
```

Four shell types:

1. **Public** (Landing) — no chrome, full marketing layout.
2. **Auth** (Login, Signup) — full-bleed cinematic backdrop + small header.
3. **App** (Browse, Search, MyList, Account) — fixed navbar that turns from transparent → blurred on scroll, plus footer.
4. **Player** (Watch) — full-viewport, auto-hiding overlays, real `<video>` element.

---

## 4. Route map & guards

[`src/App.tsx`](src/App.tsx) defines all routes plus a single `Protected` guard:

```tsx
function Protected({ children, requireProfile = true }) {
  const { user, profile } = useApp();
  if (!user) return <Navigate to="/login" replace />;
  if (requireProfile && !profile) return <Navigate to="/profiles" replace />;
  return children;
}
```

| Path | Guard | Page |
|---|---|---|
| `/` | public | Landing |
| `/login` | public | Login |
| `/signup` | public | Signup (3 steps) |
| `/profiles` | requires user | Profile picker |
| `/browse[/series\|/movies\|/new]` | requires profile | Home / filtered |
| `/search?q=...` | requires profile | Search |
| `/my-list` | requires profile | My List |
| `/watch/:id?ep=...` | requires profile | Player |
| `/account` | requires profile | Settings |

Routes are lazy-loaded via `React.lazy` + `<Suspense>`, so each route is its own bundle (the Watch route is intentionally the heaviest because it pulls in `hls.js`).

---

## 5. State & persistence

[`src/context/AppContext.tsx`](src/context/AppContext.tsx) owns all client state.

### Shape

```ts
{
  user: User | null,           // { id, email, name, plan, joinedAt }
  profile: Profile | null,     // active profile (out of 4)
  profiles: Profile[],         // static demo set
  myList: string[],            // saved title IDs (newest first)
  progress: Progress[],        // continue-watching positions
  recentSearches: string[],    // last 8 queries
}
```

### Actions

```
login(email)             selectProfile(id)        toggleMyList(titleId)
logout()                 exitProfile()            updateProgress(p)
                                                  addRecentSearch(q)
                                                  clearRecentSearches()
```

### Validated persistence

A `useEffect` writes the full state to `localStorage` under `streamflix.state.v1` whenever it changes. On mount, the provider seeds from that key, **validated by a hand-rolled type guard** that checks every field has the expected type. If the blob is corrupt JSON, a schema drift from a future version, or fails any guard, it's dropped (with a single console warning) and the app boots with defaults. The version suffix in the key (`v1`) is intended to be bumped if the persisted shape changes, so old clients drop their state on upgrade.

---

## 6. Catalog data layer

[`src/lib/catalog.ts`](src/lib/catalog.ts) is the only place that knows where catalog data comes from. Pages and components import hooks from this file, never from `data/*` directly:

```ts
useTitles(): Title[]
useFindTitle(): (id: string) => Title | undefined
useHomeRows({ kids?: boolean }): Row[]
useGenres(): string[]
useSimilarTitles(source, limit): Title[]   // intersect-by-genre, deduped
```

Today these synchronously return module-level mock data. To swap in a real backend at `/api/v1/...`:

1. Open `lib/catalog.ts`.
2. Replace each hook body with a `useEffect` + `useState` (or React Query) fetcher.
3. Add a `loading: boolean` field to each return value.
4. In consuming pages, destructure `loading` and render the existing skeleton state.

That's it. No page imports `data/*`, so no page needs to change its imports.

---

## 7. Real video playback

The Watch route in [`src/pages/Watch.tsx`](src/pages/Watch.tsx) drives a real `<video>` element via `hls.js`:

- On mount, attaches `hls.js` to the video and loads a public test manifest. Safari uses its native HLS implementation (`canPlayType('application/vnd.apple.mpegurl')`) and skips `hls.js` entirely.
- React state is **driven by** the video element, not the other way around. `timeupdate` updates `pos`, `durationchange` updates `totalSec`, `play` / `pause` update `playing`, `waiting` / `playing` update `buffering`, `volumechange` syncs `muted` and `vol`.
- The scrubber sets `video.currentTime`. The volume slider sets `video.volume` / `video.muted`. The speed grid sets `video.playbackRate`. The quality picker reads real bitrate ladders from `hls.levels` and sets `hls.currentLevel` (-1 = auto).
- On `loadedmetadata`, the player seeks to the saved position from `progress[]` if there is one (and the offset is sane).
- Every 5 s, current position is upserted into `progress[]` so a refresh resumes at the right second.
- Subtitles are presented in the UI for completeness; the demo stream doesn't ship captions and that's stated inline in the settings panel rather than faked.

The stream URL is hardcoded for now (Mux's Big Buck Bunny). In production each title would resolve to its own signed manifest URL via the media agent's pipeline described in the source prompt.

---

## 8. Component tour

### `Navbar` [`src/components/Navbar.tsx`](src/components/Navbar.tsx)

- Fixed top, full-bleed. Transparent → black-gradient → blurred panel as you scroll.
- Desktop: horizontal links. Mobile: hamburger reveals a slide-down panel.
- Search icon expands inline to an input that submits to `/search?q=`.
- Avatar opens a menu with Switch profile / Account / Sign out.

### `HeroBillboard` [`src/components/HeroBillboard.tsx`](src/components/HeroBillboard.tsx)

- Rotating cinematic hero (5 featured titles, 9 s each).
- Backdrop with a `ken-burns` 20 s animation, two gradient overlays for legibility.
- Big Bebas Neue display title, tagline italic, synopsis 3-line clamp.
- Buttons: Play (white), More info (translucent), My List (circle), Mute (bottom-right).

### `ContentRow` [`src/components/ContentRow.tsx`](src/components/ContentRow.tsx)

- Horizontal scroller with snap points.
- Chevrons fade in on row hover and disable themselves at the start/end.
- Three variants: `default`, `top10` (giant outlined numerals beside posters), `continue` (red progress bar from `progress[]`).

### `TitleCard` [`src/components/TitleCard.tsx`](src/components/TitleCard.tsx)

- Image shimmer skeleton until loaded.
- Hover lifts the card with scale + ring, reveals quick actions (Play / Add to List / Rate / More info).
- "NEW" / "ORIGINAL" badges top-left; match% / year / rating block over the bottom gradient.

### `TitleModal` [`src/components/TitleModal.tsx`](src/components/TitleModal.tsx)

- Position-fixed overlay with backdrop blur. `role="dialog"`, `aria-modal="true"`, labelled by the title.
- **Real focus trap** via [`useFocusTrap`](src/hooks/useFocusTrap.ts): on open, focus moves to the first tabbable element inside; Tab / Shift+Tab cycle inside the dialog; on close, focus returns to the element that opened it. The backdrop close button is `aria-hidden` and `tabIndex={-1}` so keyboard users only ever see the explicit X / Escape paths.
- Closes on backdrop click, Escape, or X.
- Episode list with stills, season picker dropdown.
- "More like this" grid from `useSimilarTitles`.

### `Watch` [`src/pages/Watch.tsx`](src/pages/Watch.tsx)

Full-screen player. See [§7](#7-real-video-playback) for the playback wiring. UI surface:

- Scrubber with red fill up to `pos`, draggable, driven by real `video.currentTime`.
- Skip ±10s, play/pause, mute, volume slider (expands on hover).
- Settings panel — quality (from real HLS levels), speed, subtitle language.
- Keyboard — Space (play/pause), ←→ (skip 10 s), M (mute), F (fullscreen), Esc (back).
- Auto-hide chrome after 3 s of idleness while playing; cursor hides too.
- Next-episode overlay slides in when less than 25 s remain and another episode exists.

### `AppLayout`, `AuthLayout`, `Logo`, `Footer`

Thin wrappers. `AppLayout` is Navbar + main + Footer. `AuthLayout` is the cinematic auth shell with backdrop and a "back home" link. `Logo` is the two-tone "STREAM" + "FLIX" Bebas Neue mark in three sizes.

---

## 9. What's functional vs cosmetic

The user-facing UI is dense, so it's worth being precise about what fires real state changes versus what's a visual affordance for the demo.

**Functional (clicking does something measurable):**

- Sign in, sign up (3 steps), sign out
- Profile pick (sets active profile, kids profile switches to `KIDS_ROWS`)
- Browse category filters (`/browse/series` / `/movies` / `/new`)
- Hero billboard auto-rotation and pager dots
- Hover quick actions on title cards (Play, Add to List)
- Title modal: opens / closes / Escape / focus trap / Add to My List / Play / season selector / episode click
- Search: debounced 220 ms; recent searches persist; genre chips filter; "Clear" clears recents
- My List add / remove (persisted)
- Watch: every player control drives the real `<video>` (play/pause/seek/volume/speed/quality/fullscreen). Progress saves every 5 s. Resume on reopen.
- Watch keyboard shortcuts (Space / ← → / M / F / Esc)
- Next-episode overlay → navigates to next episode and resets position
- Persisted state survives reload; corrupt state is dropped, not crashed on
- PWA install (Chrome / Edge desktop, Android Chrome, iOS Safari "Add to Home Screen") — see §11

**Cosmetic (looks real, but is decorative in this concept):**

- "Manage profiles" toggle — shows a pencil overlay but profile editing isn't implemented
- "Add profile" tile on the profile picker — disabled
- Account page tabs — toggles and selects update local UI state only, nothing persists or syncs server-side
- The bell-with-red-dot notification icon
- Footer link list (all `href="#"`)
- The Mute button on the hero billboard (no audio in the rotating hero)
- The trailer `<video>` placeholder on the landing's "Enjoy on your TV" section (empty `<source>`)
- Subtitle language choices in the player — the demo stream ships without captions; the panel says so

This split makes review fair: nothing pretends to do more than it actually does.

---

## 10. Accessibility

- **Focus trap** on `TitleModal` — Tab/Shift+Tab stay inside the dialog; previous focus restored on close. Implemented in [`src/hooks/useFocusTrap.ts`](src/hooks/useFocusTrap.ts).
- **Focus rings** forced visible via a global `focus-visible` rule (red, 2 px, offset 2 px).
- **ARIA labels** on every icon-only button (Play, Mute, Close, Open menu, Seek, Volume, etc.). The modal has `role="dialog"`, `aria-modal="true"`, and `aria-labelledby` pointing at the title heading.
- **Forms** — every input/select has either an associated `<label>` or an `aria-label`.
- **Color** — ink-on-bg passes WCAG AA at normal text size. The brand red is used for accents and large CTAs, not for body text or interactive labels where it would be marginal at AA — when red appears as text it's on a button (large) or as a decorative numeral.
- **Keyboard** — all interactive elements reachable; the modal traps; the player is fully driveable from the keyboard.
- **Reduced motion** — animations are CSS-only with short durations, so they're already gentle; a future improvement is a `@media (prefers-reduced-motion: reduce)` block to disable the Ken Burns hero.

There is no automated a11y audit in CI yet. The Playwright smoke test exercises keyboard close on the modal (`Escape`) and the focus-trap behavior is testable manually with Tab through any open modal.

---

## 11. PWA

[`vite.config.ts`](vite.config.ts) registers `vite-plugin-pwa` with `registerType: 'autoUpdate'`. On build:

- A `manifest.webmanifest` is emitted with PNG icons (no orientation lock, so the player can rotate to landscape on phones).
- Three icons live under `public/icons/` and are generated from `public/favicon.svg` by [`scripts/gen-icons.mjs`](scripts/gen-icons.mjs) (a small `sharp` script): a 192 PNG, a 512 PNG (purpose: `any`), and a 512 PNG with 12 % padding (purpose: `maskable`) so it survives whatever shape Android masks it into.
- A service worker (`sw.js`) is generated by Workbox. Runtime caching is configured for the picsum.photos imagery and Google Fonts so a return visit can re-render the UI with cached art.
- The HTML keeps `<meta name="theme-color">` for the Android system bar and the Apple `apple-mobile-web-app-*` flags for iOS standalone.

Installation:

- **Chrome / Edge desktop** — install icon in the address bar
- **Android Chrome** — menu → "Install app"
- **iOS Safari** — Share → "Add to Home Screen"

On install you get a standalone app with no browser chrome, the cinematic theme color for the system bar, and the StreamFlix mark as the icon. Rotation is allowed.

To regenerate icons after editing the SVG:

```bash
npm run gen:icons
```

---

## 12. Animations & motion

Defined in [`tailwind.config.js`](tailwind.config.js):

| Class | Where |
|---|---|
| `animate-ken-burns` | Hero & auth backdrops — slow scale + translate, 20 s alternate |
| `animate-fade-up` | Hero copy, modal contents, landing sections |
| `animate-scale-in` | Modals, popovers, settings panel |
| `animate-shimmer` | Skeleton placeholders on images |
| `animate-pulse-soft` | Live indicators (notification dot) |

All animations are CSS-only — no JS animation library.

---

## 13. Responsive strategy

Tailwind breakpoints used:

- `sm` 640 px — phone landscape
- `md` 768 px — tablet
- `lg` 1024 px — small desktop / TV browser

The nav collapses below `lg`. Cards size with viewport units on mobile (`w-[44vw]`) and fixed widths from `sm` up. The hero scales font size from `5xl` → `8xl` across breakpoints and uses `svh` units to avoid the iOS Safari bottom-bar jump. The Watch page can go true fullscreen via the Fullscreen API on F or the fullscreen button.

---

## 14. Tests

One Playwright smoke test in [`tests/smoke.spec.ts`](tests/smoke.spec.ts), runnable with `npm run test:e2e`. It builds and previews the production bundle (via `playwright.config.ts`'s `webServer`) and drives Chromium through:

1. Critical user journey — sign in → profile pick → browse → search → modal → Add to My List → My List shows the title.
2. Watch route mounts and renders the player chrome (HLS load is intentionally not assertion-blocked — we don't want CI failures from a public test stream blip).
3. Persisted state survives reload.
4. Corrupt persisted state doesn't crash the app (the state validator drops it).

The journey test exercises the focus trap implicitly (Escape closes the modal). A future improvement is an explicit Tab-cycle assertion.

---

## 15. Build & deploy

```
npm run build       # tsc -b && vite build → dist/
npm run preview     # serve dist/ on http://localhost:4173
```

The output is **static** (HTML + JS + CSS + images + PWA assets), so it deploys to anything: Vercel, Netlify, Cloudflare Pages, S3 + CloudFront, or an `nginx` container. No Node runtime is required at serve time.

Routing is client-side — the host needs a catch-all rewrite to `index.html` so deep links like `/watch/t1` work:

- **Vercel** — zero config (automatic SPA fallback)
- **Netlify** — `_redirects` with `/* /index.html 200`
- **nginx** — `try_files $uri /index.html;`

Bundle is code-split per route via `React.lazy`. The Watch route is intentionally the heaviest because it pulls in `hls.js`; everything else is small.

---

## 16. What you'd build next (to ship for real)

Aligned to the source prompt's contract:

1. **Express API** at `/api/v1/...` exposing the same shapes as `src/types/index.ts`. Pages already consume via `lib/catalog` hooks, so the swap is genuinely localized.
2. **MongoDB schemas** matching the data model — start with `Users`, `Profiles`, `Titles`, `Episodes`, `Progress`, `MyList`.
3. **Real auth** with JWT + refresh rotation. Replace the demo `login()` with a real call. The httpOnly refresh cookie strategy from the prompt's Auth agent is the recommended path.
4. **Real HLS pipeline** — uploads → transcode worker → segmented `.m3u8` in object storage → signed CDN URLs scoped to a user's plan tier. The Watch component is already shaped for this; only the manifest URL needs to be per-title.
5. **Stripe billing** — plug into the Membership tab.
6. **Server-side recommendations** — replace hand-curated `data/rows.ts` with API-derived rails.
7. **Admin panel** — content CRUD.
8. **Flutter mobile**, if native is needed — for most cases the PWA covers it.

---

## 17. Known limitations

- Auth is local-only. Any email + 4+ char password works; nothing is sent anywhere.
- The catalog is 30 fictional titles. Searching for "Inception" returns nothing — try "Crimson", "Atlas", "Skyfire", "Spire".
- Imagery is sourced from `picsum.photos` (seeded), so it's real photos but not movie stills.
- The HLS stream is hardcoded — every title plays the same Big Buck Bunny manifest. In production each title resolves to its own signed URL.
- The demo stream ships without captions; the subtitle selector in the player says so.
- No automated accessibility audit in CI yet. The Playwright suite covers behavior; an `axe-core` check is a natural follow-up.
- No real analytics, error tracking, or feature flags.

---

## 18. Files you'll touch most often

| What you want to change | File |
|---|---|
| Add a title | [`src/data/titles.ts`](src/data/titles.ts) |
| Re-curate a home rail | [`src/data/rows.ts`](src/data/rows.ts) |
| Swap mock data for a real backend | [`src/lib/catalog.ts`](src/lib/catalog.ts) (only) |
| Add or remove persisted state | [`src/context/AppContext.tsx`](src/context/AppContext.tsx) (remember to extend the type guard) |
| Change brand color / fonts | [`tailwind.config.js`](tailwind.config.js) |
| Tweak global button / chip / glass styles | [`src/index.css`](src/index.css) |
| Add a route | [`src/App.tsx`](src/App.tsx) + new file in `src/pages/` |
| Swap the demo stream | `DEMO_STREAM` const in [`src/pages/Watch.tsx`](src/pages/Watch.tsx) |
| Regenerate PWA icons | [`scripts/gen-icons.mjs`](scripts/gen-icons.mjs) then `npm run gen:icons` |
| Tune service-worker caching | `workbox.runtimeCaching` in [`vite.config.ts`](vite.config.ts) |
| Add a Playwright test | new file in [`tests/`](tests/) |

---

## 19. Source prompt

The full multi-agent prompt this was built from is at [`../netflix-clone-multi-agent-prompt.md`](../netflix-clone-multi-agent-prompt.md). This frontend implements the "critical user journey" from Section 6 of that prompt end-to-end with real HLS playback:

> Sign up → verify → pick a profile → see a personalized home feed → search a title → open detail → press play → progress is saved → leave → return → "Continue Watching" resumes → add to My List.
