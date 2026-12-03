process.env.DB_PATH = ":memory:";

const test = require("node:test");
const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");

const { requestLogger } = require("../src/logger");
const { liveness, createReadiness, readiness } = require("../src/health");
const { securityHeaders } = require("../src/security");

function mockRes() {
  const res = new EventEmitter();
  res.statusCode = 200;
  res.body = undefined;
  res.headers = {};
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (body) => {
    res.body = body;
    return res;
  };
  res.setHeader = (name, value) => {
    res.headers[name] = value;
  };
  return res;
}

function captureConsole(method, fn) {
  const original = console[method];
  const lines = [];
  console[method] = (line) => lines.push(line);
  try {
    fn();
  } finally {
    console[method] = original;
  }
  return lines;
}

test("health: liveness reports ok with uptime", () => {
  const res = mockRes();
  liveness({}, res);
  assert.equal(res.body.status, "ok");
  assert.equal(typeof res.body.uptimeSeconds, "number");
});

test("health: readiness reports the seeded internship count", () => {
  const res = mockRes();
  readiness({}, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.status, "ready");
  assert.equal(res.body.internships, 8);
});

test("health: readiness returns 503 when the database check fails", () => {
  const failing = createReadiness(() => {
    throw new Error("database is down");
  });
  const res = mockRes();
  const errors = captureConsole("error", () => failing({}, res));
  assert.equal(res.statusCode, 503);
  assert.equal(res.body.status, "unavailable");
  assert.equal(JSON.parse(errors[0]).message, "readiness check failed");
});

test("logging: writes one JSON line per request without any body data", () => {
  const req = {
    method: "POST",
    path: "/api/applications",
    body: { email: "private@example.com", phone: "9876543210" },
  };
  const res = mockRes();
  const lines = captureConsole("log", () => {
    requestLogger(req, res, () => {});
    res.statusCode = 201;
    res.emit("finish");
  });
  assert.equal(lines.length, 1);
  const entry = JSON.parse(lines[0]);
  assert.equal(entry.level, "info");
  assert.equal(entry.method, "POST");
  assert.equal(entry.path, "/api/applications");
  assert.equal(entry.status, 201);
  assert.equal(typeof entry.durationMs, "number");
  assert.ok(!lines[0].includes("private@example.com"));
  assert.ok(!lines[0].includes("9876543210"));
});

test("logging: client errors are warnings and server errors are errors", () => {
  const warn = mockRes();
  const warnLines = captureConsole("log", () => {
    requestLogger({ method: "GET", path: "/x" }, warn, () => {});
    warn.statusCode = 404;
    warn.emit("finish");
  });
  assert.equal(JSON.parse(warnLines[0]).level, "warn");

  const failed = mockRes();
  const errorLines = captureConsole("error", () => {
    requestLogger({ method: "GET", path: "/x" }, failed, () => {});
    failed.statusCode = 500;
    failed.emit("finish");
  });
  assert.equal(JSON.parse(errorLines[0]).level, "error");
});

test("security: HSTS is sent only over HTTPS", () => {
  const secure = mockRes();
  securityHeaders({ secure: true }, secure, () => {});
  assert.match(secure.headers["Strict-Transport-Security"], /max-age=/);

  const plain = mockRes();
  securityHeaders({ secure: false }, plain, () => {});
  assert.equal(plain.headers["Strict-Transport-Security"], undefined);
});
