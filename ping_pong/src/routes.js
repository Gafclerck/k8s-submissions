const express = require("express");
const { incrementCounter, getCounter } = require("./counter_repository");

const router = express.Router();

router.get("/pingpong", async (req, res) => {
  try {
    const count = await incrementCounter();
    res.send(`pong ${count}`);
  } catch (error) {
    console.error("Failed to increment counter:", error);
    res.sendStatus(500);
  }
});

router.get("/pings", async (req, res) => {
  try {
    const count = await getCounter();
    res.json({ pings: count });
  } catch (error) {
    console.error("Failed to fetch counter:", error);
    res.sendStatus(500);
  }
});

module.exports = router;
