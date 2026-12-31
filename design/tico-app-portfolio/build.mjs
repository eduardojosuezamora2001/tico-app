import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"
import { pathToFileURL } from "node:url"
const dir = import.meta.dirname
const root = path.resolve(dir, "../../apps/web")
const req = createRequire(path.join(root, "package.json"))
const { build } = await import(pathToFileURL(req.resolve("vite")))
const read = (file) => fs.readFileSync(path.join(dir, file), "utf8")
const css = read("src/style.css").replace(
  /url\(\.\.\/assets\/(.*?)\)/g,
  (_, file) =>
    "url(data:font/woff2;base64," +
    fs.readFileSync(path.join(dir, "assets", file)).toString("base64") +
    ")"
)
const app = read("src/main.jsx").replace(
  /import \{[^{}]+\} from "\.\/data\.js"/,
  () => read("src/data.js").replaceAll("export ", "")
)
const bundle = await build({
  root,
  configFile: false,
  envFile: false,
  logLevel: "error",
  plugins: [
    {
      name: "portfolio-preview",
      enforce: "pre",
      load(id) {
        if (id.endsWith("/src/main.tsx")) return app
      },
    },
  ],
  build: {
    write: false,
    copyPublicDir: false,
    modulePreload: false,
    rolldownOptions: {
      input: path.join(root, "src/main.tsx"),
      output: { codeSplitting: false, format: "iife" },
    },
  },
})
const chunks = bundle.output.filter((f) => f.type === "chunk")
if (chunks.length !== 1) throw Error("Revisar salida")
const script = chunks[0].code.replaceAll("</script", "<\\/script")
const photos = Object.fromEntries(
  fs
    .readdirSync(path.join(dir, "assets"))
    .filter((f) => f.endsWith(".webp"))
    .map((file) => [
      file.slice(0, -5),
      "data:image/webp;base64," +
        fs.readFileSync(path.join(dir, "assets", file)).toString("base64"),
    ])
)
const html = `<!doctype html>
<html lang="es-CR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline';font-src data:;img-src data:;connect-src 'none';form-action 'none';base-uri 'none'">
<title>TicoApp · Plaza de comercios locales</title><style>${css}</style></head>
<body><div id="root"></div><script>const photos=${JSON.stringify(photos)};</script><script>${script}</script></body></html>`
fs.writeFileSync(path.join(dir, "index.html"), html)
console.log("TicoApp", Buffer.byteLength(html), "bytes")
