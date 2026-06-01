const http = require("http");
const fs = require("fs");
const path = require("path");

const dir = process.argv[2] || ".";
const port = parseInt(process.argv[3]) || 4000;

http
  .createServer((req, res) => {
    let filePath = path.join(dir, req.url === "/" ? "index.html" : req.url);
    const ext = path.extname(filePath);
    const mime = {
      ".html": "text/html", ".js": "application/javascript",
      ".css": "text/css", ".json": "application/json", ".ico": "image/x-icon",
      ".map": "application/json", ".png": "image/png", ".svg": "image/svg+xml",
    };

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end("Not found");
      } else {
        res.writeHead(200, {
          "Content-Type": mime[ext] || "text/plain",
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
        });
        res.end(data);
      }
    });
  })
  .listen(port, () => console.log(`Serving ${dir} on :${port}`));
