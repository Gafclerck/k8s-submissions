const http = require("http");
const fs = require("fs/promises");

const PORT = process.env.PORT || 3000;
const LOG_FILE = process.env.LOG_FILE || "/usr/src/app/files/output.log";
const INFO_FILE = process.env.INFO_FILE || "/usr/src/app/config/information.txt";
const MESSAGE = process.env.MESSAGE || "";
const PING_PONG_URL = process.env.PING_PONG_URL || "http://pingpong-svc:2345";

const readInfoFile = async () => {
  try {
    const content = await fs.readFile(INFO_FILE, "utf8");
    return content.trimEnd();
  } catch (err) {
    if (err.code === "ENOENT") {
      return "information.txt not found";
    }
    throw err;
  }
};

const readLatestLogLine = async () => {
  try {
    const content = await fs.readFile(LOG_FILE, "utf8");
    const lines = content.trim().split(/\r?\n/).filter(Boolean);
    return lines.length > 0
      ? lines[lines.length - 1]
      : "Waiting for log output...";
  } catch (err) {
    if (err.code === "ENOENT") {
      return "Waiting for log output...";
    }
    throw err;
  }
};

const fetchPingPongCounter = async () => {
  const res = await fetch(`${PING_PONG_URL}/pings`);
  if (!res.ok) {
    throw new Error(`Ping-pong service returned HTTP ${res.status}`);
  }
  const data = await res.json();
  return data.pings ?? 0;
};

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && (req.url === "/" || req.url === "/status")) {
    try {
      const [infoContent, latestLine, counter] = await Promise.all([
        readInfoFile(),
        readLatestLogLine(),
        fetchPingPongCounter(),
      ]);
      res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(
        `file content: ${infoContent}\n` +
          `env variable: MESSAGE=${MESSAGE}\n` +
          `${latestLine}\n` +
          `Ping / Pongs: ${counter}\n`
      );
    } catch (err) {
      console.error("Failed to fetch status:", err);
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Failed to fetch status\n");
    }
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not found\n");
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});
