// Bundle only the browser experiments. No Worker, environment file or API is needed.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { build } from "vite";

const result = await build({
  configFile: false,
  envDir: false,
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: {
    lib: { entry: "build/offline.tsx", name: "WhyMorph", formats: ["iife"] },
    write: false,
    license: { fileName: "licenses.md" },
    cssCodeSplit: false,
    copyPublicDir: false,
  },
});

if ("on" in result) throw new Error("Unexpected watch mode");
const files = (Array.isArray(result) ? result : [result]).flatMap((item) => item.output);
const entry = files.find((file) => file.type === "chunk" && file.isEntry);
if (entry?.type !== "chunk") throw new Error("Missing offline script");
const js = entry.code;

function textAsset(suffix: string) {
  const asset = files.find((file) => file.fileName.endsWith(suffix));
  if (asset?.type !== "asset" || typeof asset.source !== "string") {
    throw new Error("Missing text asset: " + suffix);
  }
  return asset.source;
}

let css = textAsset(".css");
const notices = textAsset("licenses.md");
const license = await readFile("LICENSE", "utf8");

for (const name of ["volcano-real-v2.png", "volcano-erupting-v2.png"]) {
  const png = await readFile("public/" + name);
  if (!css.includes("/" + name)) throw new Error("Missing volcano scene: " + name);
  css = css.replaceAll("/" + name, "data:image/png;base64," + png.toString("base64"));
}

const html = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>WhyMorph | 火山と雨・雷の実験</title>
<style>${css}</style>
</head>
<body>
<div id="root"></div>
<noscript>実験を操作するにはJavaScriptを有効にしてください。</noscript>
<script>${js.replace(/<\/script/gi, "<\\/script")}</script>
<script type="text/plain" id="licenses">${[license, notices].join("\n").replace(/<\/script/gi, "<\\/script")}</script>
</body></html>`;

await mkdir("out", { recursive: true });
await writeFile("out/WhyMorph.html", html);
console.log("Open out/WhyMorph.html in a browser.");
