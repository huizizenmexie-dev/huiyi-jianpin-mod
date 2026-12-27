import { jsxLocPlugin } from "@builder.io/vite-plugin-jsx-loc";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import legacy from "@vitejs/plugin-legacy";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import { normalizeBasePath } from "./client/src/content/url";
import { isValidLocale } from "./client/src/i18n/config";
import { getProducts } from "./client/src/lib/productData";

// Compile the existing translation tables once per language. Each browser
// import contains only the requested catalogue and has a content-hashed URL.
const cataloguePrefix = "virtual:catalogue/";
const localizedCatalogue: Plugin = {
  name: "localized-catalogue",
  resolveId(id) {
    if (id.startsWith(cataloguePrefix)) return "\0" + id;
  },
  load(id) {
    if (!id.startsWith("\0" + cataloguePrefix)) return;
    const locale = id.slice(cataloguePrefix.length + 1);
    if (!isValidLocale(locale)) throw new Error(`Unknown catalogue: ${locale}`);
    return `export default ${JSON.stringify(getProducts(locale))};`;
  },
};

// Vite's SPA preview otherwise serves the homepage with HTTP 200 for missing
// routes. Use the same error document a static deployment serves.
const staticPreview: Plugin = {
  name: "static-preview-404",
  configurePreviewServer(server) {
    const base = server.config.base;
    const output = path.resolve(server.config.root, server.config.build.outDir);
    const errorFile = path.join(output, "404.html");
    server.middlewares.use((req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") return next();
      const pathname = new URL(req.url || "/", "http://localhost").pathname;
      if (!pathname.startsWith(base)) return next();
      const local = pathname.slice(base.length);
      const file = path.resolve(output, local);
      const withinOutput = file === output || file.startsWith(output + path.sep);
      if (!/^(404\/?|404\.html)$/.test(local) && withinOutput && existsSync(file)) return next();
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      res.end(req.method === "HEAD" ? undefined : readFileSync(errorFile));
    });
  },
};

const plugins = [
  staticPreview,
  localizedCatalogue,
  react(),
  tailwindcss(),
  { ...jsxLocPlugin(), apply: "serve" as const },
  legacy({
    targets: ["defaults", "not IE 11"],
    polyfills: ["es.promise", "es.array.iterator", "es.object.assign"],
  }),
];

export default defineConfig({
  base: normalizeBasePath(
    process.env.BASE_PATH || process.env.VITE_BASE_PATH || "/"
  ),
  plugins,
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
    },
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  publicDir: path.resolve(import.meta.dirname, "client", "public"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
    target: "es2017",
    manifest: true,
  },
  server: {
    port: 3000,
    strictPort: false,
    host: true,
    allowedHosts: ["localhost", "127.0.0.1"],
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
});
