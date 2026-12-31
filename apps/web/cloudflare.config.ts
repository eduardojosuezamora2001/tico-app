import { bindings, defineConfig, exports, triggers } from "cf/config"
import * as entrypoint from "./worker/index.ts" with { type: "cf-worker" }

export default defineConfig({
  worker: {
    name: "tico-app",
    compatibilityDate: "2026-12-31",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint,
    workersDev: true,
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api", "/api/*"],
    },
    env: {
      NODE_ENV: bindings.text("production"),
      CORS_ORIGIN: bindings.text("https://tico-app.eduardojzv.workers.dev"),
      REALTIME: bindings.durableObject({
        worker: "tico-app",
        exportName: "Realtime",
      }),
    },
    exports: { Realtime: exports.durableObject({ storage: "sqlite" }) },
    triggers: [triggers.scheduled({ schedule: "0 * * * *" })],
  },
})
