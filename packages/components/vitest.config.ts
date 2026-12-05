import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    environmentOptions: {
      jsdom: {
        // A URL is required for jsdom to expose localStorage/sessionStorage.
        url: "http://localhost/",
      },
    },
  },
});
