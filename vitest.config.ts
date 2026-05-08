import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/__tests__/setup.ts"],
    css: false,
    include: ["src/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "json-summary"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/**/*.test.{ts,tsx}",
        "src/__tests__/**",
        "src/index.ts",
        "src/types.ts",
        "src/components/index.ts",
        "src/storage/index.ts",
      ],
      thresholds: {
        // The drag-and-drop handlers in Match.tsx require real PointerEvents
        // to fire reliably and are tested via e2e (not jsdom unit tests).
        // The functions threshold is set slightly below 90% to accommodate this.
        lines: 95,
        functions: 88,
        branches: 90,
        statements: 95,
      },
    },
  },
});
