import { defineConfig } from "tsup";
import { copyFileSync } from "node:fs";
import { resolve } from "node:path";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    storage: "src/storage/index.ts",
  },
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  external: ["react", "react-dom"],
  esbuildOptions(options) {
    options.jsx = "automatic";
  },
  injectStyle: false,
  async onSuccess() {
    // Copy stylesheet alongside the JS bundles
    copyFileSync(
      resolve("src/styles.css"),
      resolve("dist/styles.css")
    );
    console.log("CSS  dist/styles.css copied");
  },
});
