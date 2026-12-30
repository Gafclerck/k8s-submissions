const http = require("http");
const fs = require("fs/promises");

const PORT = process.env.PORT || 3000;
const LOG_FILE = process.env.LOG_FILE || "/usr/src/app/files/output.log";
const COUNTER_FILE = process.env.COUNTER_FILE || "/usr/src/app/files/counter.txt";

const readLatestLogLine = async () => {
  try {
    const content = await fs.readFile(LOG_FILE, "utf8");
    const lines = content.trim().split(/\r?\n/).filter(Boolean);
    return lines.length > 0 ? lines[lines.length - 1] : "Waiting for log output...";
  } catch (err) {
    if (err.code === "ENOENT") {
      return "Waiting for log output...";
    }
    throw err;
  }
};

const readPingPongCounter = async () => {
  try {
    const raw = await fs.readFile(COUNTER_FILE, "utf8");
    return raw.trim() || "0";
  } catch (err) {
    if (err.code === "ENOENT") {
      return "0";
    }
    throw err;
  }
};

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && (req.url === "/" || req.url === "/status")) {
    try {
      const [latestLine, counter] = await Promise.all([
        readLatestLogLine(),
        readPingPongCounter(),
      ]);
      res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(`${latestLine}\nPing / Pongs: ${counter}\n`);
    } catch (err) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Failed to read shared status\n");
    }
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not found\n");
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});
