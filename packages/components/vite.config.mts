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
      },
      name: "StrataElements",
      fileName: (_format, entryName) => `${entryName}.js`,
      formats: ["es"],
    },
    rollupOptions: { external: ["lit"] },
  },
});
