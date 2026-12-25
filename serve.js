// Tiny static server for previewing the invitation locally:  node serve.js
// (Supports byte ranges, which browsers need to play the film.)
const http = require("http"), fs = require("fs"), path = require("path");
const arg = (name) => { const hit = process.argv.find((x) => x.startsWith("--" + name + "=")); return hit ? Number(hit.split("=")[1]) : 0; };
const root = __dirname, port = arg("port") || Number(process.env.PORT) || 4173;
const kbps = arg("kbps");            // e.g. --kbps=3000 to imitate a phone connection
function send(stream, res) {
  if (!kbps) { stream.pipe(res); return; }
  const perMs = (kbps * 1000) / 8 / 1000;
  stream.on("data", (chunk) => { stream.pause(); res.write(chunk); setTimeout(() => stream.resume(), chunk.length / perMs); });
  stream.on("end", () => res.end());
  res.on("close", () => stream.destroy());
}
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml",
  ".mp4": "video/mp4", ".mp3": "audio/mpeg", ".ico": "image/x-icon" };

http.createServer((req, res) => {
  let rel = decodeURIComponent(req.url.split("?")[0]);
  if (rel.endsWith("/")) rel += "index.html";
  const file = path.join(root, path.normalize(rel));
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, { "Content-Type": "text/plain" }).end("Not found"); return; }
    const head = { "Content-Type": types[path.extname(file).toLowerCase()] || "application/octet-stream", "Accept-Ranges": "bytes", "Cache-Control": "no-cache" };
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || "");
    if (range) {
      const start = range[1] ? Number(range[1]) : 0;
      const end = range[2] ? Math.min(Number(range[2]), st.size - 1) : st.size - 1;
      if (start > end || start >= st.size) { res.writeHead(416, { "Content-Range": "bytes */" + st.size }).end(); return; }
      res.writeHead(206, { ...head, "Content-Range": `bytes ${start}-${end}/${st.size}`, "Content-Length": end - start + 1 });
      send(fs.createReadStream(file, { start, end, highWaterMark: 16384 }), res);
    } else {
      res.writeHead(200, { ...head, "Content-Length": st.size });
      send(fs.createReadStream(file, { highWaterMark: 16384 }), res);
    }
  });
}).listen(port, "127.0.0.1", () => console.log("Invitation running at http://127.0.0.1:" + port));
