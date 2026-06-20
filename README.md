# StreamFlix

A premium Netflix-style streaming app concept, built in **React + TypeScript + Vite + Tailwind**. Cinematic dark UI, fully responsive, installable as a real PWA, with **actual HLS video playback** via `hls.js`.

> Concept project — frontend only, with realistic mock catalog data. The auth, billing and per-title media URLs are stubbed; everything that depends on a backend is clearly marked.

---

## Screenshots

_TODO once deployed_ — drop into `docs/screenshots/` and reference here:

| | |
|---|---|
| ![Landing](docs/screenshots/landing.png) | ![Browse](docs/screenshots/browse.png) |
| Landing — cinematic hero, plans, FAQ | Browse — hero billboard + 11 content rails |
| ![Modal](docs/screenshots/modal.png) | ![Player](docs/screenshots/player.png) |
| Title detail — episodes, More Like This | Player — real HLS, scrubber, settings |
| ![Profiles](docs/screenshots/profiles.png) | ![Mobile](docs/screenshots/mobile.png) |
| Profile picker | Mobile / installed PWA |

A short capture of the hero rotation, hover-to-modal, and play journey would do more than any paragraph — add a GIF at `docs/screenshots/journey.gif`.

A deployed live demo isn't included in this repo. The output is a static bundle (`npm run build`) so it deploys to Vercel / Netlify / Cloudflare Pages with no server.

---

## Quick start

```bash
# install
npm install

# regenerate PWA icons from the SVG (only needed if you edit favicon.svg)
npm run gen:icons

# dev server with HMR
npm run dev            # http://localhost:5173

# production build (includes typecheck, SW, manifest, PNG icons)
npm run build
npm run preview        # serve dist/ locally

# end-to-end smoke test (builds + previews + drives a real browser)
npm run test:e2e
```

### Demo flow

`/` → **Sign In** → any email, any 4+ char password → pick a profile → land on **Browse** → hover any card → open the modal → press **Play** → real HLS stream loads (Big Buck Bunny test stream from Mux) → scrubber, volume, speed, fullscreen, keyboard shortcuts all drive the actual `<video>` element. Progress is persisted; refresh and reopen the title to resume.

State persists to `localStorage` under `streamflix.state.v1`. The persisted blob is validated on read — a corrupt or schema-drifted entry is dropped rather than crashing the app. To reset: DevTools → Application → Local Storage → delete the key.

---

## What's in the box

- 9 fully-built screens: Landing, Login, Signup (3-step), Profiles, Browse, Search, MyList, Watch, Account
- Real HLS video playback via `hls.js` against a public test stream — scrubber, quality switching from real manifest levels, playback speed, mute/volume, fullscreen, keyboard shortcuts, auto-hiding chrome, next-episode overlay, 5-second progress persistence
- Real focus trap on the title modal (Tab / Shift+Tab wrap inside the dialog; focus returns to the trigger on close)
- Real PWA: vite-plugin-pwa generates the manifest + service worker; 192/512 PNG icons (separate maskable variant) generated from the SVG via a `sharp` script; runtime caching for poster art and webfonts; no orientation lock so the player can rotate to landscape
- Centralized data access via `lib/catalog` hooks (`useTitles`, `useHomeRows`, `useFindTitle`, `useSimilarTitles`) so the eventual swap to a real `/api/v1/...` is genuinely localized to one file
- Persisted-state validation with a hand-rolled type guard — corrupt blobs are dropped on read, not crashed on
- One Playwright smoke test covering: sign in → profile → browse → search → modal → My List, plus reload-persistence and corrupt-state recovery
- Cinematic Tailwind design system: brand red, Bebas Neue display, Ken Burns hero, hover-reveal card actions, Top-10 with giant outlined numerals, shimmer skeletons

---

## Where things live

The canonical doc is **[PROJECT.md](PROJECT.md)** — it covers architecture, route map, design tokens, state shape, the catalog hook layer, the player wiring, accessibility, PWA setup, deploy notes, what's functional vs decorative, and what to build next.

See [LICENSE](LICENSE) for the MIT license and the trademark / non-affiliation notice (StreamFlix is not affiliated with Netflix, Inc.).

The original multi-agent prompt this was built from is in [`../netflix-clone-multi-agent-prompt.md`](../netflix-clone-multi-agent-prompt.md).

---

## Credits

- Imagery: [picsum.photos](https://picsum.photos) (seeded for stable hashes)
- HLS test stream: [Mux](https://test-streams.mux.dev) (Big Buck Bunny)
- Icons: [lucide-react](https://lucide.dev)
- Fonts: [Inter](https://fonts.google.com/specimen/Inter), [Bebas Neue](https://fonts.google.com/specimen/Bebas+Neue)
