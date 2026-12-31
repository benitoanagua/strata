import { defineConfig } from "vitest/config";
import { svelte } from "@sveltejs/vite-plugin-svelte";

export default defineConfig({
  plugins: [svelte()],
  resolve: {
    // jsdom tests exercise client-side Svelte APIs (mount/unmount); without
    // the browser condition "svelte" resolves to the server build.
    conditions: ["browser"],
  },
  test: { environment: "jsdom", include: ["test/**/*.test.ts"] },
});
