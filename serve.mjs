// Aperçu local de dist/ avec les URL propres de Vercel (/equipage → equipage.html, /en → en/index.html).
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, resolve as abs } from "node:path";
import { fileURLToPath } from "node:url";

const dist = join(fileURLToPath(new URL(".", import.meta.url)), "dist");
const port = Number(process.env.PORT) || 4321;
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2",
  ".xml": "application/xml", ".txt": "text/plain; charset=utf-8",
};

async function locate(pathname) {
  for (const c of [pathname, `${pathname}.html`, join(pathname, "index.html")]) {
    const f = abs(join(dist, c));
    if (!f.startsWith(dist)) return null;
    try { if ((await stat(f)).isFile()) return f; } catch {}
  }
  return null;
}

createServer(async (req, res) => {
  const f = await locate(decodeURIComponent(new URL(req.url, "http://localhost").pathname));
  if (!f) { res.writeHead(404, { "content-type": "text/plain" }); return res.end("404"); }
  res.writeHead(200, { "content-type": types[extname(f)] || "application/octet-stream" });
  res.end(await readFile(f));
}).listen(port, () => console.log(`http://localhost:${port}`));
