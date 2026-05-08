import { defineConfig } from "tsup";

export default defineConfig({
  entry: { "popizz.umd": "src/index.ts" },
  format: ["iife"],
  globalName: "Popizz",
  platform: "browser",
  sourcemap: true,
  minify: true,
  external: ["react", "react-dom"],
  esbuildOptions(options) {
    options.jsx = "automatic";
    // Map React globals for UMD consumers
    options.define = {
      "process.env.NODE_ENV": '"production"',
    };
  },
  // Consumers load React separately via CDN
  noExternal: ["@dnd-kit/core", "@dnd-kit/sortable", "@dnd-kit/utilities"],
  outDir: "dist",
});
