/// <reference types='vitest' />

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { nxViteTsPaths } from "@nx/vite/plugins/nx-tsconfig-paths.plugin";
import react from "@vitejs/plugin-react-swc";
import type { Plugin } from "vite";
import { defineConfig, searchForWorkspaceRoot } from "vite";

const fromHere = (file: string) => fileURLToPath(new URL(file, import.meta.url));

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Fills the page titles and link previews from resume.json, so they never drift from the CV.
const resumeMeta = (): Plugin => ({
  name: "resume-meta",
  transformIndexHtml: (html) => {
    const file = fromHere("src/data/resume.json");
    const { basics } = JSON.parse(readFileSync(file, "utf8"));

    return html
      .replace(/%RESUME_NAME%/g, escapeHtml(basics.name))
      .replace(/%RESUME_HEADLINE%/g, escapeHtml(basics.headline));
  },
});

export default defineConfig({
  // Relative URLs work both on a GitHub Pages project path and on a custom domain.
  base: "./",

  cacheDir: "../../node_modules/.vite/profile",

  build: {
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: fromHere("index.html"),
        cv: fromHere("cv/index.html"),
      },
    },
  },

  server: {
    host: true,
    port: 6174,
    fs: { allow: [searchForWorkspaceRoot(process.cwd())] },
  },

  plugins: [react(), nxViteTsPaths(), resumeMeta()],

  test: {
    globals: true,
    environment: "jsdom",
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
  },
});
