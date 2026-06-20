import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: [
        "favicon.svg",
        "icons/icon-192.png",
        "icons/icon-512.png",
        "icons/icon-512-maskable.png",
      ],
      manifest: {
        name: "StreamFlix",
        short_name: "StreamFlix",
        description: "Premium streaming. Cinematic experience. Anywhere.",
        start_url: "/",
        display: "standalone",
        background_color: "#0a0a0f",
        theme_color: "#0a0a0f",
        // No `orientation` lock: lets the player rotate to landscape.
        icons: [
          {
            src: "/icons/icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/icons/icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/icons/icon-512-maskable.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        // Cache the app shell and previously fetched poster/backdrop images so
        // a return visit (offline) can still render the UI with cached art.
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.origin === "https://picsum.photos",
            handler: "CacheFirst",
            options: {
              cacheName: "streamflix-images",
              expiration: {
                maxEntries: 200,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: ({ url }) =>
              url.origin === "https://fonts.googleapis.com" ||
              url.origin === "https://fonts.gstatic.com",
            handler: "StaleWhileRevalidate",
            options: { cacheName: "streamflix-fonts" },
          },
        ],
      },
    }),
  ],
});
