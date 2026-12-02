const path = require("node:path");
const express = require("express");
const routes = require("./src/routes");
const { securityHeaders, createRateLimiter } = require("./src/security");
const { requestLogger, log } = require("./src/logger");
const { liveness, readiness } = require("./src/health");

const app = express();
const PORT = process.env.PORT || 3000;

app.disable("x-powered-by");
// The app runs behind one proxy when hosted (for example on Render), so the
// real client IP is needed for rate limiting and HTTPS detection.
app.set("trust proxy", 1);

app.use(requestLogger);
app.use(securityHeaders);
app.use("/api", (req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});
app.use("/api", createRateLimiter({ windowMs: 60 * 1000, max: 100 }));
app.use(express.json({ limit: "10kb" }));

app.get("/health", liveness);
app.get("/ready", readiness);

app.use("/api", routes);
app.use(express.static(path.join(__dirname, "public"), { maxAge: "10m" }));

app.use((req, res) => {
  res.status(404).json({
    error: { code: "NOT_FOUND", message: "Route not found" },
  });
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      error: { code: "INVALID_JSON", message: "Request body contains invalid JSON" },
    });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({
      error: { code: "PAYLOAD_TOO_LARGE", message: "Request body is too large" },
    });
  }
  log("error", "unhandled error", { error: err.message });
  res.status(500).json({
    error: { code: "SERVER_ERROR", message: "Something went wrong" },
  });
});

if (require.main === module) {
  const server = app.listen(PORT, () => {
    log("info", "server started", { port: Number(PORT) });
  });

  const shutdown = (signal) => {
    log("info", "shutting down", { signal });
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

module.exports = app;
