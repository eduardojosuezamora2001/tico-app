import { cloudflare } from "@cloudflare/vite-plugin"
import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, loadEnv } from "vite"

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  if (mode === "cloudflare") {
    // Mantener el .env privado del monorepo fuera de la entrada de Cloudflare.
    const publicEnv = loadEnv(
      mode,
      path.resolve(import.meta.dirname, "../.."),
      "VITE_"
    )
    Object.assign(process.env, publicEnv, {
      VITE_REALTIME_TRANSPORT: "websocket",
      VITE_API_URL: "https://tico-app.eduardojzv.workers.dev",
      VITE_SERVER_HEALTH_URL:
        "https://tico-app.eduardojzv.workers.dev/api/health",
    })
  }
  return {
    plugins: [
      react(),
      tailwindcss(),
      ...(mode === "cloudflare" ? cloudflare() : []),
    ],
    // El .env vive en la raiz del monorepo y se comparte con apps/api.
    envDir:
      mode === "cloudflare"
        ? false
        : path.resolve(import.meta.dirname, "../.."),
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "./src"),
      },
    },
    server: {
      port: 5173,
      strictPort: true,
    },
  }
})
