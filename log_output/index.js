const http = require("http");
const crypto = require("crypto");

const PORT = process.env.PORT || 3000;
const randomString = crypto.randomUUID();
let lastTimestamp = new Date().toISOString();

const logStatus = () => {
  lastTimestamp = new Date().toISOString();
  console.log(`${lastTimestamp}: ${randomString}`);
};

logStatus();
setInterval(logStatus, 5000);

const server = http.createServer((req, res) => {
  if (req.method === "GET" && (req.url === "/" || req.url === "/status")) {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(`${lastTimestamp}: ${randomString}\n`);
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not found\n");
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});

