import { defineConfig, type Plugin } from "vite";
import fs from "node:fs";
import { isHiddenPublicAsset } from "./src/siteConfig";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function hideUnavailableAssets(): Plugin {
  let publicDir: string;

  return {
    name: "hide-unavailable-assets",
    config: () => ({ build: { copyPublicDir: false } }),
    configResolved(config) {
      publicDir = config.publicDir;
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = (req.url ?? "").split("?")[0];
        const assetPath = pathname.replace(/^\/(?:public\/)?/i, "");
        if (isHiddenPublicAsset(assetPath)) {
          res.statusCode = 404;
          res.end();
          return;
        }
        next();
      });
    },
    writeBundle({ dir }) {
      if (!publicDir || !dir) return;

      fs.cpSync(publicDir, dir, {
        recursive: true,
        filter: source =>
          !isHiddenPublicAsset(
            path.relative(publicDir, source).split(path.sep).join("/")
          ),
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), hideUnavailableAssets()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
