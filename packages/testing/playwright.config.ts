import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./visual",
  // Run spec files in parallel across workers. Each spec file still runs its
  // own tests sequentially, but multiple files run concurrently.
  // The catalog preview server is stateless (read-only), so this is safe.
  // On CI we cap at 2 to avoid OOM on the 2-core runner; locally 4 is fast.
  workers: process.env.CI ? 2 : 4,
  fullyParallel: false, // keep tests within a file sequential
  use: {
    baseURL: "http://127.0.0.1:5174",
    colorScheme: "light",
    reducedMotion: "reduce",
    viewport: { width: 1280, height: 900 },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command:
        "pnpm --filter @strata/catalog preview --host 127.0.0.1 --port 5174 --strictPort",
      url: "http://127.0.0.1:5174",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      // Serves the SSR host maquette (integrations/aspnet/test/fixtures/) and
      // the built strata-web assets with the repo root as document root.
      command: "node visual/fixtures/static-server.mjs 5199",
      url: "http://127.0.0.1:5199/integrations/aspnet/test/fixtures/ssr-host.html",
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
  ],
});
