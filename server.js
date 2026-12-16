const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 8787;

const ROUTES = {
  "/": () => "index.html",
  "/index.html": () => "index.html",
  "/original": () => "original.html",
  "/goc": () => "original.html",
  "/review": () => "review.html",
  "/copy-review": () => "copy-review.html",
  "/copy": () => "copy-review.html",
  "/revise": () => "option-1.html",
  "/b2b": () => "option-1.html",
  "/option-1": () => "option-1.html",
  "/option-2": () => "option-2.html",
  "/option-3": () => "option-3.html",
  "/critique": () => "critique.html",
};

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

const server = http.createServer((req, res) => {
  const rawUrl = (req.url || "/").split("?")[0];
  let decodedPath = "/";
  try {
    decodedPath = decodeURIComponent(rawUrl);
  } catch {
    decodedPath = rawUrl;
  }

  const normalizedKey = decodedPath.length > 1 ? decodedPath.replace(/\/+$/, "") : "/";
  const targetFile = ROUTES[normalizedKey] ? ROUTES[normalizedKey]() : decodedPath.replace(/^\/+/, "");

  if (!targetFile) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("404 - File not found");
    return;
  }

  const fullPath = path.resolve(ROOT, targetFile);
  if (!fullPath.startsWith(path.resolve(ROOT))) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("403 - Forbidden");
    return;
  }

  fs.stat(fullPath, (err, stat) => {
    if (err || !stat.isFile()) {
      const requestedNfc = path.basename(targetFile).normalize("NFC");
      const matched = fs.readdirSync(ROOT).find((f) => f.normalize("NFC") === requestedNfc);
      if (!matched) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("404 - Không tìm thấy trang: " + decodedPath);
        return;
      }
      serveFile(path.join(ROOT, matched), res);
      return;
    }
    serveFile(fullPath, res);
  });
});

function serveFile(filePath, res) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME[ext] || "application/octet-stream";
  res.writeHead(200, {
    "Content-Type": contentType,
    "Cache-Control": "no-cache",
  });
  fs.createReadStream(filePath).pipe(res);
}

server.listen(PORT, "127.0.0.1", () => {
  console.log("=========================================================");
  console.log(" Oriny B2B Design Hub Server is running!");
  console.log(` Hub (All Options & Diff) : http://localhost:${PORT}/`);
  console.log(` Option 1 (Editorial)     : http://localhost:${PORT}/option-1.html`);
  console.log(` Option 2 (Diplomatic)    : http://localhost:${PORT}/option-2.html`);
  console.log(` Option 3 (B2B Estimator) : http://localhost:${PORT}/option-3.html`);
  console.log(` Copywriting Review       : http://localhost:${PORT}/copy-review.html`);
  console.log(` Design Critique          : http://localhost:${PORT}/critique.html`);
  console.log(` Initial Design Review    : http://localhost:${PORT}/review.html`);
  console.log(` Original HTML            : http://localhost:${PORT}/original.html`);
  console.log("=========================================================");
});
