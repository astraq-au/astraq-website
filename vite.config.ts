import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from "vite";
import { ALLIANCE_API, MAX_REQUEST_BYTES } from "./src/lib/alliance";
import { STORE_ENQUIRY_ENDPOINT, MAX_STORE_REQUEST_BYTES } from "./src/lib/storeEnquiry";
import { handleAlliance } from "./server/alliance";
import { handleStore } from "./server/store";
import { processSupplier } from "./server/supplier";
import { SUPPLIER_API, SUPPLIER_BODY_LIMIT } from "./src/lib/supplierWorkspace";
import { createAllianceTrial, createStoreTrial } from "./scripts/allianceTrial";
import fs from "node:fs";
import { isHiddenPublicAsset } from "./src/siteConfig";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Use the same server-only implementation for local Vite and Vercel.
function formApis(): Plugin {
  function mount({ middlewares, config }: Pick<ViteDevServer, "middlewares" | "config">, preview = false) {
    // Only the local server has a trial adapter. The deployed API never imports it.
    let trialStore: Promise<ReturnType<typeof import("./scripts/supplierTrial").createSupplierTrial>> | undefined;
    middlewares.use(SUPPLIER_API, async (req, res, next) => {
      try {
        const host = req.headers.host;
        if (!["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress ?? "") ||
            !["127.0.0.1:" + req.socket.localPort, "localhost:" + req.socket.localPort].includes(host ?? "") ||
            req.headers.origin !== "http://" + host || req.headers["x-forwarded-for"] || req.headers.forwarded ||
            req.method !== "POST") {
          res.writeHead(403).end();
          return;
        }
        const chunks: Buffer[] = [];
        let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size > SUPPLIER_BODY_LIMIT) { res.writeHead(413).end(); return; }
          chunks.push(chunk);
        }
        trialStore ??= import("./scripts/supplierTrial").then(module => module.createSupplierTrial());
        const services = await trialStore;
        const response = await processSupplier(new Request("http://" + host + SUPPLIER_API, {
          method: "POST", headers: req.headers as Record<string, string>, body: Buffer.concat(chunks),
        }), () => services);
        res.writeHead(response.status, Object.fromEntries(response.headers));
        res.end(Buffer.from(await response.arrayBuffer()));
      } catch (error) {
        next(error);
      }
    });
    const trial = config.mode === "alliance-trial" || config.mode === "supplier-trial";
    if (trial && (config.isProduction || preview || config.server.host !== "127.0.0.1" ||
      config.server.port !== (config.mode === "supplier-trial" ? 5175 : 5174))) {
      throw new Error("Use npm run trial:alliance for local testing only.");
    }
    const env = trial ? {} : loadEnv(config.mode, config.envDir, ["RESEND_", "ALLIANCE_", "UPSTASH_", "KV_REST_"]);
    const routes = [
      { endpoint: ALLIANCE_API, limit: MAX_REQUEST_BYTES, live: handleAlliance, local: createAllianceTrial },
      { endpoint: STORE_ENQUIRY_ENDPOINT, limit: MAX_STORE_REQUEST_BYTES, live: handleStore, local: createStoreTrial },
    ];
    for (const { endpoint, limit, live, local } of routes) {
      const run = trial ? local() : (request: Request) => live(request, env);
      middlewares.use(endpoint, async (req, res, next) => {
        try {
          if (trial && (req.socket.remoteAddress !== "127.0.0.1" || req.headers.host !== "127.0.0.1:" + config.server.port
            || req.headers.origin !== "http://127.0.0.1:" + config.server.port)) {
            res.writeHead(403).end();
            return;
          }
          const chunks: Buffer[] = [];
          let size = 0;
          for await (const chunk of req) {
            size += chunk.length;
            if (size > limit) {
              res.writeHead(413).end();
              return;
            }
            chunks.push(chunk);
          }
          const request = new Request("http://localhost" + endpoint, {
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
  }
  return {
    name: "form-apis",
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
  plugins: [react(), tailwindcss(), hideUnavailableAssets(), formApis()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
