const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;
let counter = 0;

app.get("/pingpong", (req, res) => {
  const current = counter;
  counter++;
  res.send(`pong ${current}`);
});

app.get("/pings", (req, res) => {
  res.json({ pings: counter });
});

app.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});
