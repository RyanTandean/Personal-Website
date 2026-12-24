// Minimal static server for the built site in dist/, used by the Playwright
// tests. Behaves like Cloudflare Pages for what the tests touch: "/x/" serves
// x/index.html, unknown paths get dist/404.html with a 404 status, and the
// headers in public/_headers are applied (so a too-strict Content-Security-
// Policy fails the tests instead of breaking the live site).
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";

const root = join(import.meta.dirname, "..", "dist");
const port = Number(process.env.PORT ?? 4322);

if (!existsSync(join(root, "index.html"))) {
  console.error("dist/ is missing. Run `npm run build` first.");
  process.exit(1);
}

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
  ".txt": "text/plain",
  ".xml": "application/xml",
};

// Parse _headers: an unindented path pattern, then indented "Name: value" lines.
const headerRules = [];
if (existsSync(join(root, "_headers"))) {
  for (const line of readFileSync(join(root, "_headers"), "utf8").split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (!/^\s/.test(line)) headerRules.push({ pattern: line.trim(), headers: {} });
    else if (headerRules.length) {
      const i = line.indexOf(":");
      headerRules.at(-1).headers[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
  }
}
const headersFor = (urlPath) =>
  Object.assign(
    {},
    ...headerRules
      .filter((r) => (r.pattern.endsWith("*") ? urlPath.startsWith(r.pattern.slice(0, -1)) : urlPath === r.pattern))
      .map((r) => r.headers),
  );

createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname)).replace(/^([/\\])+/, "");
  let file = join(root, path);
  if (!file.startsWith(root)) file = "";
  if (file && existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");

  if (file && existsSync(file)) {
    res.writeHead(200, { ...headersFor("/" + path.replace(/\\/g, "/")), "content-type": types[extname(file)] ?? "application/octet-stream" });
    res.end(readFileSync(file));
  } else {
    res.writeHead(404, { ...headersFor("/" + path.replace(/\\/g, "/")), "content-type": types[".html"] });
    res.end(readFileSync(join(root, "404.html")));
  }
}).listen(port, () => console.log(`Serving dist/ at http://localhost:${port}`));
