import path from "node:path";
import { fileURLToPath } from "node:url";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

const root = path.dirname(fileURLToPath(import.meta.url));
const monorepoRoot = path.resolve(root, "..");

export default defineConfig({
  plugins: [tailwindcss(), reactRouter(), tsconfigPaths()],
  // Bun workspaces hoist packages under the repo root `.bun` store —
  // allow Vite to serve those assets (fonts, optimized deps, HMR runtime).
  server: {
    fs: {
      allow: [root, monorepoRoot],
    },
  },
  optimizeDeps: {
    // Force a clean prebundle after workspace layout changes
    holdUntilCrawlEnd: true,
  },
});
