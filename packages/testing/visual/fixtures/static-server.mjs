#!/usr/bin/env node
/**
 * Minimal static file server rooted at the repository root, used to serve the
 * SSR host maquette (integrations/aspnet/test/fixtures/ssr-host.html) and the
 * built STRATA web assets (integrations/aspnet/dist/strata-web/) to Playwright
 * exactly as an ASP.NET Core host would serve /_content/<PackageId>/ files.
 *
 * Usage: node static-server.mjs <port>
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../..",
);
const port = Number(process.argv[2] ?? 5199);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".map": "application/json",
  ".txt": "text/plain; charset=utf-8",
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  let pathname = decodeURIComponent(url.pathname);
  // Map the ASP.NET Core static-web-assets path used by the SSR maquette
  // onto the built bundle, exactly like /_content/<PackageId>/ resolution.
  if (pathname.startsWith("/_content/StrataDesignSystem.Web/")) {
    pathname = pathname.replace(
      "/_content/StrataDesignSystem.Web/",
      "/integrations/aspnet/dist/strata-web/",
    );
  }
  if (pathname.endsWith("/")) pathname += "index.html";
  const filePath = path.join(repoRoot, pathname);
  if (
    !filePath.startsWith(repoRoot) ||
    !fs.existsSync(filePath) ||
    !fs.statSync(filePath).isFile()
  ) {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("not found");
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    "content-type": MIME[ext] ?? "application/octet-stream",
    "cache-control": "no-store",
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(port, "127.0.0.1", () => {
  console.log(
    `static-server listening on http://127.0.0.1:${port} (root: ${repoRoot})`,
  );
});
