import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from "vite";
import { ALLIANCE_API, MAX_REQUEST_BYTES } from "./src/lib/alliance";
import { handleAlliance } from "./server/alliance";
import { createAllianceTrial } from "./scripts/allianceTrial";
import fs from "node:fs";
import { isHiddenPublicAsset } from "./src/siteConfig";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Use the same server-only implementation for local Vite and Vercel.
function allianceApi(): Plugin {
  function mount({ middlewares, config }: Pick<ViteDevServer, "middlewares" | "config">, preview = false) {
    const trial = config.mode === "alliance-trial";
    if (trial && (config.isProduction || preview || config.server.host !== "127.0.0.1" || config.server.port !== 5174)) {
      throw new Error("Use npm run trial:alliance for local testing only.");
    }
    const env = trial ? {} : loadEnv(config.mode, config.envDir, ["RESEND_", "ALLIANCE_", "UPSTASH_", "KV_REST_"]);
    const run = trial ? createAllianceTrial() : (request: Request) => handleAlliance(request, env);
    middlewares.use(ALLIANCE_API, async (req, res, next) => {
      try {
        if (trial && (req.socket.remoteAddress !== "127.0.0.1" || req.headers.host !== "127.0.0.1:5174"
          || req.headers.origin !== "http://127.0.0.1:5174")) {
          res.writeHead(403).end();
          return;
        }
        const chunks: Buffer[] = [];
        let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size > MAX_REQUEST_BYTES) {
            res.writeHead(413).end();
            return;
          }
          chunks.push(chunk);
        }
        const request = new Request("http://localhost" + ALLIANCE_API, {
          method: req.method,
          headers: {
            "content-type": req.headers["content-type"] || "",
            "sec-fetch-site": req.headers["sec-fetch-site"] || "",
            "x-forwarded-for": req.socket.remoteAddress || "local",
          },
          body: req.method === "POST" ? Buffer.concat(chunks) : undefined,
        });
        const response = await run(request);
        res.writeHead(response.status, Object.fromEntries(response.headers));
        res.end(await response.text());
      } catch (error) {
        next(error);
      }
    });
  }
  return {
    name: "alliance-api",
    configureServer: mount,
    configurePreviewServer(server) { mount(server, true); },
    transformIndexHtml(_html, context) {
      if (context.server?.config.mode !== "alliance-trial") return;
      return [{ tag: "script", injectTo: "head-prepend", children:
        'if (!localStorage.getItem("astraq-language")) localStorage.setItem("astraq-language","zh");' }];
    },
  };
}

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
  plugins: [react(), tailwindcss(), hideUnavailableAssets(), allianceApi()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
