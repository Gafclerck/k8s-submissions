const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const COUNTER_FILE = process.env.COUNTER_FILE || "/usr/src/app/files/counter.txt";

fs.mkdirSync(path.dirname(COUNTER_FILE), { recursive: true });

const readCounter = () => {
  try {
    const raw = fs.readFileSync(COUNTER_FILE, "utf8").trim();
    const parsed = Number.parseInt(raw, 10);
    return Number.isNaN(parsed) ? 0 : parsed;
  } catch (err) {
    if (err.code === "ENOENT") {
      fs.writeFileSync(COUNTER_FILE, "0", "utf8");
      return 0;
    }
    throw err;
  }
};

let counter = readCounter();

app.get("/pingpong", (req, res) => {
  const current = counter;
  counter++;
  fs.writeFileSync(COUNTER_FILE, String(counter), "utf8");
  res.send(`pong ${current}`);
});

app.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});
