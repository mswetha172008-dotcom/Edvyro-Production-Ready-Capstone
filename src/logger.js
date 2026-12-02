const LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };
const configured = process.env.LOG_LEVEL || "info";

function log(level, message, meta = {}) {
  if ((LEVELS[level] ?? 2) > (LEVELS[configured] ?? 2)) return;
  const line = JSON.stringify({
    time: new Date().toISOString(),
    level,
    message,
    ...meta,
  });
  if (level === "error") {
    console.error(line);
  } else {
    console.log(line);
  }
}

// Logs one line per request. Request bodies, emails and phone numbers
// are never logged.
function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();
  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    let level = "info";
    if (res.statusCode >= 500) level = "error";
    else if (res.statusCode >= 400) level = "warn";
    log(level, "request", {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      durationMs: Math.round(durationMs * 10) / 10,
    });
  });
  next();
}

module.exports = { log, requestLogger };
