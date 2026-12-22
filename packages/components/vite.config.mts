import { defineConfig } from "vite";
import { resolve } from "node:path";
import dts from "vite-plugin-dts";

export default defineConfig({
  plugins: [
    dts({
      entryRoot: "src",
      tsconfigPath: "./tsconfig.build.json",
      insertTypesEntry: true,
    }),
  ],
  build: {
    target: "es2021",
    cssCodeSplit: false,
    outDir: "dist",
    lib: {
      entry: {
        "strata-components.es": resolve(__dirname, "src/main.ts"),
        "strata-wiki.es": resolve(__dirname, "src/wiki.ts"),
        "strata-media.es": resolve(__dirname, "src/media.ts"),
        "strata-catalog.es": resolve(__dirname, "src/catalog.ts"),
        "extras-tile": resolve(__dirname, "src/extras/tile.ts"),
        "extras-theme-toggle": resolve(__dirname, "src/extras/theme-toggle.ts"),
        "extras-viewer-settings": resolve(
          __dirname,
          "src/extras/viewer-settings.ts",
        ),
        "extras-logo": resolve(__dirname, "src/extras/logo.ts"),
        "extras-grille": resolve(__dirname, "src/extras/grille.ts"),
        "extras-carousel": resolve(__dirname, "src/extras/carousel.ts"),
        "extras-slideshow": resolve(__dirname, "src/extras/slideshow.ts"),
        "extras-card": resolve(__dirname, "src/extras/card.ts"),
        "extras-sticky": resolve(__dirname, "src/extras/sticky.ts"),
        "extras-ticker": resolve(__dirname, "src/extras/ticker.ts"),
        "extras-ranked-list": resolve(__dirname, "src/extras/ranked-list.ts"),
        "extras-gallery": resolve(__dirname, "src/extras/gallery.ts"),
      },
      name: "StrataElements",
      fileName: (_format, entryName) => `${entryName}.js`,
      formats: ["es"],
    },
    rollupOptions: { external: ["lit"] },
  },
});
