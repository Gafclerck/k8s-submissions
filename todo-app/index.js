const express = require("express");
const fs = require("fs");
const fsp = fs.promises;
const path = require("path");

const app = express();

const requireEnv = (name) => {
  const value = process.env[name];
  if (!value || value.trim() === "") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
};

const PORT = Number(requireEnv("PORT"));
const CACHE_DIR = requireEnv("CACHE_DIR");
const IMAGE_URL = requireEnv("IMAGE_URL");
const IMAGE_TTL_MS = Number(requireEnv("IMAGE_TTL_MS"));

if (!Number.isInteger(PORT) || PORT <= 0) {
  throw new Error(`Invalid PORT value: ${process.env.PORT}`);
}
if (!Number.isFinite(IMAGE_TTL_MS) || IMAGE_TTL_MS <= 0) {
  throw new Error(`Invalid IMAGE_TTL_MS value: ${process.env.IMAGE_TTL_MS}`);
}

const IMAGE_PATH = path.resolve(CACHE_DIR, "image.jpg");
const TEMP_IMAGE_PATH = path.resolve(CACHE_DIR, "image.jpg.tmp");

fs.mkdirSync(CACHE_DIR, { recursive: true });

let refreshPromise = null;

const getImageStats = async () => {
  try {
    return await fsp.stat(IMAGE_PATH);
  } catch (err) {
    if (err.code === "ENOENT") {
      return null;
    }
    throw err;
  }
};

const refreshImage = () => {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(IMAGE_URL, { redirect: "follow" });
      if (!response.ok) {
        throw new Error(
          `Failed to fetch image: ${response.status} ${response.statusText}`
        );
      }

      const buffer = Buffer.from(await response.arrayBuffer());
      await fsp.mkdir(CACHE_DIR, { recursive: true });
      await fsp.writeFile(TEMP_IMAGE_PATH, buffer);
      // Atomic rename preserves crash safety and updates image.jpg mtime on the PV.
      await fsp.rename(TEMP_IMAGE_PATH, IMAGE_PATH);
    } catch (err) {
      await fsp.rm(TEMP_IMAGE_PATH, { force: true }).catch(() => {});
      throw err;
    }
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
};

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/image", async (req, res) => {
  try {
    const stats = await getImageStats();

    if (!stats) {
      await refreshImage();
    } else if (Date.now() - stats.mtimeMs >= IMAGE_TTL_MS) {
      // Serve the expired image one more time while refreshing in the background.
      refreshImage().catch((err) => {
        console.error("Background image refresh failed:", err);
      });
    }

    res.set("Cache-Control", "no-store");
    res.sendFile(IMAGE_PATH, { cacheControl: false, lastModified: false });
  } catch (err) {
    console.error("Failed to serve cached image:", err);
    res.status(502).send("Failed to load image");
  }
});

const handleShutdown = (req, res) => {
  console.log("Shutdown requested for testing; exiting process...");
  res.status(200).send("Shutting down container for testing...\n");
  setTimeout(() => {
    process.exit(1);
  }, 100);
};

app.route("/shutdown").get(handleShutdown).post(handleShutdown);

app.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});
