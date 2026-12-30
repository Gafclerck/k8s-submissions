const http = require("http");
const fs = require("fs/promises");

const PORT = process.env.PORT || 3000;
const LOG_FILE = process.env.LOG_FILE || "/usr/src/app/files/output.log";

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && (req.url === "/" || req.url === "/status")) {
    try {
      const content = await fs.readFile(LOG_FILE, "utf8");
      res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(content);
    } catch (err) {
      if (err.code === "ENOENT") {
        res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Waiting for log output...\n");
        return;
      }
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Failed to read log file\n");
    }
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not found\n");
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});
