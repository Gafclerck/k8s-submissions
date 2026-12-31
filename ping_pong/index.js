const express = require("express");
const { initCounterTable } = require("./src/counter_repository");
const routes = require("./src/routes");

const PORT = process.env.PORT || 3000;
const app = express();

app.use(routes);

async function start() {
  await initCounterTable();
  app.listen(PORT, () => {
    console.log(`Server started in port ${PORT}`);
  });
}

start().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
