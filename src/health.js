const db = require("./db");
const { log } = require("./logger");

const startedAt = Date.now();

// Liveness: the process is running.
function liveness(req, res) {
  res.json({
    status: "ok",
    uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
  });
}

// Readiness: the database can be queried.
function createReadiness(
  check = () => db.prepare("SELECT COUNT(*) AS count FROM internships").get()
) {
  return function readiness(req, res) {
    try {
      const { count } = check();
      res.json({ status: "ready", internships: count });
    } catch (error) {
      log("error", "readiness check failed", { error: error.message });
      res.status(503).json({ status: "unavailable" });
    }
  };
}

module.exports = { liveness, readiness: createReadiness(), createReadiness };
