const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const LOG_FILE = process.env.LOG_FILE || "/usr/src/app/files/output.log";
const randomString = crypto.randomUUID();

fs.mkdirSync(path.dirname(LOG_FILE), { recursive: true });

const writeStatus = () => {
  const line = `${new Date().toISOString()}: ${randomString}\n`;
  fs.appendFileSync(LOG_FILE, line);
  console.log(line.trim());
};

writeStatus();
setInterval(writeStatus, 5000);
