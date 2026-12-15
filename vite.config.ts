import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Relative base keeps the build portable on GitHub Pages project sites
// (https://user.github.io/repository/) and custom domains alike.
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    target: "es2020",
    assetsInlineLimit: 4096,
    chunkSizeWarningLimit: 620,
  },
});
